import { getBackendToken } from "@/domains/discord/backendSession";
import { ApiError, apiClient, type WatchTimeSyncResponse } from "@/shared/api";
import { logger } from "@/shared/logger";
import {
    leaderboardOptIn,
    userStats,
    watchTimeAccumulator,
} from "@/shared/storage";
import { isSavingParticipation } from "./client";
import {
    batchSize,
    earliestUpload,
    SERVER_SYNC_GRACE_SECONDS,
    tierBatch,
} from "./syncSchedule";
import { getOwner } from "./watchTimeQueue";
import { acknowledgeTime } from "./watchTotals";
export async function flushPending(reason: string): Promise<void> {
    const acc = await watchTimeAccumulator.getValue();
    if (
        acc.optOutPending ||
        isSavingParticipation() ||
        acc.pendingMs < 1000 ||
        Date.now() < earliestUpload(acc) ||
        !(await leaderboardOptIn.getValue())
    )
        return;
    if (globalThis.navigator?.onLine === false) {
        await watchTimeAccumulator.setValue({ ...acc, offlinePending: true });
        return;
    }
    const token = await getBackendToken();
    if (
        !token ||
        !acc.owner ||
        acc.owner !== (await getOwner()) ||
        !(await leaderboardOptIn.getValue())
    )
        return;
    // Include any overshoot when allowed, including on logout.
    const fullBatch = batchSize(acc);
    const allowed =
        acc.lastSyncAt === undefined
            ? Infinity
            : Math.floor((Date.now() - acc.lastSyncAt) / 1000) +
              SERVER_SYNC_GRACE_SECONDS;
    const batchSeconds =
        fullBatch > allowed ? (tierBatch(acc) ?? fullBatch) : fullBatch;

    // Freeze the amount before sending. A lost response must retry the same
    // sequence and amount even if more playback arrives before the next alarm.
    const streamId = acc.streamId ?? crypto.randomUUID();
    const sequence = acc.sequence ?? 1;
    const cached = await userStats.getValue();
    // A fresh stats read between attempts may already include this batch.
    const sendingBase =
        acc.sendingBase ??
        acknowledgeTime(cached, acc.confirmed, 0, Date.now());
    const frozen = {
        ...acc,
        streamId,
        sequence,
        sendingSeconds: batchSeconds,
        sendingBase,
    };
    await watchTimeAccumulator.setValue(frozen);
    if (isSavingParticipation()) return;
    const deltaSeconds = batchSeconds;
    const send = (jwt: string) => {
        apiClient.setToken(jwt);
        return apiClient.syncWatchTime({
            deltaSeconds,
            site: "combined",
            streamId,
            sequence,
        });
    };

    let result: WatchTimeSyncResponse;
    try {
        result = await send(token).catch(async (error: unknown) => {
            if (!(error instanceof ApiError && error.isAuthError()))
                throw error;
            const { discord_token } =
                await browser.storage.local.get("discord_token");
            if (typeof discord_token !== "string") throw error;
            const refreshed = await getBackendToken(discord_token, token);
            if (
                !refreshed ||
                refreshed === token ||
                acc.owner !== (await getOwner()) ||
                isSavingParticipation() ||
                !(await leaderboardOptIn.getValue())
            ) {
                throw error;
            }
            return send(refreshed);
        });
        // Keep the frozen sequence when an outage returns a malformed success body.
        if (
            !result ||
            (result.accepted === true
                ? result.addedSeconds !== deltaSeconds &&
                  !(result.replayed && result.addedSeconds === 0)
                : result.accepted !== false ||
                  (result.reason !== "opted_out" && result.reason !== "wait"))
        ) {
            throw new Error("Watch-time acknowledgement unavailable");
        }
    } catch (error) {
        await watchTimeAccumulator.setValue({
            ...frozen,
            offlinePending: error instanceof ApiError && error.isNetworkError(),
            serverRetryAt:
                Date.now() +
                (error instanceof ApiError ? error.retryAfterMs : 0),
            failures: (acc.failures ?? 0) + 1,
            retryAfter:
                Date.now() +
                Math.max(
                    error instanceof ApiError ? error.retryAfterMs : 0,
                    Math.min(
                        6 * 3600000,
                        900000 * 2 ** Math.min(5, acc.failures ?? 0),
                    ),
                ) +
                Math.random() * 30000,
        });
        if (error instanceof ApiError && error.isNetworkError()) {
            logger.warn(
                "[watch-time] Network unavailable during sync. Pending time kept for retry.",
            );
            return;
        }
        logger.warn(`[watch-time] Sync failed (${reason})`, error);
        return;
    }
    if (result.accepted) {
        const now = Date.now();
        const confirmed = acknowledgeTime(
            null,
            sendingBase,
            result.addedSeconds,
            now,
        );
        await watchTimeAccumulator.setValue({
            ...frozen,
            sequence: sequence + 1,
            tierProgress: result.tierProgress,
            nextSyncAt: undefined,
            sendingSeconds: undefined,
            sendingBase: undefined,
            offlinePending: false,
            serverRetryAt: 0,
            recoveryAfter: 0,
            failures: 0,
            retryAfter: 0,
            lastSyncAt: now,
            pendingMs: acc.pendingMs - deltaSeconds * 1000,
            confirmed: { ...confirmed, owner: acc.owner },
        });
    } else if (result.reason === "opted_out") {
        await watchTimeAccumulator.removeValue();
        if (acc.owner === (await getOwner()))
            await leaderboardOptIn.setValue(false);
    } else if (result.reason === "wait") {
        const retryAt = Date.now() + (result.retryAfterSeconds ?? 900) * 1000;
        await watchTimeAccumulator.setValue({
            ...frozen,
            offlinePending: false,
            failures: 0,
            serverRetryAt: retryAt,
            retryAfter: retryAt,
        });
    }
}
