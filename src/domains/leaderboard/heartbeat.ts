import { exchangeForBackendToken } from "@/domains/discord/tokens";
import { hasActiveSession } from "@/domains/playback";
import { ApiError, apiClient, type WatchTimeSyncResponse } from "@/shared/api";
import { logger } from "@/shared/logger";
import {
    activityEnabled,
    backendJwt,
    disabledSites,
    leaderboardOptIn,
    privacyEnabled,
    userStats,
    type WatchTimeAccumulatorData,
    watchTimeAccumulator,
} from "@/shared/storage";
import { isSavingParticipation } from "./client";
import { enqueue, getOwner, resetBaseline } from "./watchTimeQueue";
import { acknowledgeTime } from "./watchTotals";

const ALARM_NAME = "leaderboard_heartbeat";
const MAX_DELTA_SECONDS = 900;
const SYNC_MS = MAX_DELTA_SECONDS * 1000;
const SERVER_SYNC_GRACE_SECONDS = 5;

const MAX_WALL_DELTA_MS = 30_000;
const MAX_PLAYBACK_RATE = 2.5;

type Tick = {
    currentMs: number;
    isPaused: boolean;
    isActiveTab: boolean;
    siteKey: string;
};

// At accelerated playback the full balance may exceed the server allowance.
// Schedule against the exact threshold so the deadline stops moving.
function tierBatch(acc: WatchTimeAccumulatorData): number | undefined {
    const tier = acc.tierProgress;
    if (!tier?.nextTierSeconds || acc.sendingSeconds !== undefined) return;
    const remaining = tier.nextTierSeconds - tier.totalSeconds;
    if (
        Number.isSafeInteger(remaining) &&
        remaining > 0 &&
        remaining <= MAX_DELTA_SECONDS &&
        acc.pendingMs >= remaining * 1000
    )
        return remaining;
}

function batchSize(acc: WatchTimeAccumulatorData): number {
    return (
        acc.sendingSeconds ??
        Math.min(Math.floor(acc.pendingMs / 1000), MAX_DELTA_SECONDS)
    );
}

function earliestUpload(acc: WatchTimeAccumulatorData): number {
    const allowedAt =
        acc.lastSyncAt === undefined
            ? 0
            : acc.lastSyncAt +
              ((tierBatch(acc) ?? batchSize(acc)) - SERVER_SYNC_GRACE_SECONDS) *
                  1000;
    return Math.max(allowedAt, acc.retryAfter ?? 0, acc.serverRetryAt ?? 0);
}

// Elapsed wall time and accumulated playback are two ways to reach the
// same deadline. Never restart the countdown after a pause or worker restart.
function deadline(acc: WatchTimeAccumulatorData, now: number): number {
    const remaining = tierBatch(acc) ? 0 : Math.max(0, SYNC_MS - acc.pendingMs);
    return Math.max(
        earliestUpload(acc),
        Math.min(acc.nextSyncAt ?? Infinity, now + remaining),
    );
}

async function updateFlushAlarm(): Promise<void> {
    let acc = await watchTimeAccumulator.getValue();
    const existing = await browser.alarms.get(ALARM_NAME);
    if (acc.optOutPending || acc.pendingMs < 1000) {
        if (existing) await browser.alarms.clear(ALARM_NAME);
        return;
    }
    // Seed the first batch from the existing account cache. Ignore older
    // snapshots and never mix accounts or change a frozen request.
    const cached = await userStats.getValue();
    const tier = cached?.tierProgress;
    if (
        tier &&
        cached.user.discordId === acc.owner &&
        acc.sendingSeconds === undefined &&
        tier.totalSeconds >= (acc.confirmed?.seconds.allTime ?? 0) &&
        tier.totalSeconds > (acc.tierProgress?.totalSeconds ?? -1)
    ) {
        acc = { ...acc, tierProgress: tier };
        await watchTimeAccumulator.setValue(acc);
    }
    const now = Date.now();
    // Preserve an earlier scheduled alarm when upgrading from periodic sync.
    const savedDeadline = acc.nextSyncAt;
    if (acc.nextSyncAt === undefined && existing?.periodInMinutes) {
        acc = { ...acc, nextSyncAt: existing.scheduledTime };
    }
    let when = deadline(acc, now);
    if (when <= now) {
        // Leave a recovery alarm in place if the worker stops mid-request.
        await browser.alarms.create(ALARM_NAME, { when: now + SYNC_MS });
        await flushPending("deadline");
        acc = await watchTimeAccumulator.getValue();
        if (acc.optOutPending || acc.pendingMs < 1000) {
            await browser.alarms.clear(ALARM_NAME);
            return;
        }
        const after = Date.now();
        when = deadline(acc, after);
        // Offline or missing account data must not cause a tight retry loop.
        if (when <= after) {
            when = after + SYNC_MS;
            acc = { ...acc, retryAfter: when };
        }
        await watchTimeAccumulator.setValue({ ...acc, nextSyncAt: when });
        await browser.alarms.create(ALARM_NAME, { when });
        return;
    }
    if (savedDeadline !== when)
        await watchTimeAccumulator.setValue({ ...acc, nextSyncAt: when });
    if (existing?.periodInMinutes || existing?.scheduledTime !== when) {
        await browser.alarms.create(ALARM_NAME, { when });
    }
}

export function recordPlaybackTick(tick: Tick): Promise<void> {
    const now = Date.now();
    const activeSession = hasActiveSession();
    return enqueue(async () => {
        const [acc, activity, optedIn, privacy, token, disabled] =
            await Promise.all([
                watchTimeAccumulator.getValue(),
                activityEnabled.getValue(),
                leaderboardOptIn.getValue(),
                privacyEnabled.getValue(),
                backendJwt.getValue(),
                disabledSites.getValue(),
            ]);
        if (acc.optOutPending) {
            const owner = await getOwner();
            if (owner && acc.owner && acc.owner !== owner) {
                await watchTimeAccumulator.removeValue();
                await updateFlushAlarm();
            }
            return;
        }
        const eligible =
            activeSession &&
            activity &&
            optedIn &&
            !isSavingParticipation() &&
            !privacy &&
            token &&
            tick.isActiveTab &&
            !disabled.includes(tick.siteKey);
        // No baseline to clear and no credit to record. Pending retries use the alarm.
        if (!eligible && acc.lastTickAt === null && acc.lastVideoMs === null)
            return;
        const owner = await getOwner();
        if (!owner) return;
        if (acc.owner && acc.owner !== owner) {
            await watchTimeAccumulator.removeValue();
            await updateFlushAlarm();
            return;
        }
        let pendingMs = acc.pendingMs;
        const wallMs = now - (acc.lastTickAt ?? now);
        const videoMs = tick.currentMs - (acc.lastVideoMs ?? tick.currentMs);

        if (
            eligible &&
            !acc.wasPaused &&
            acc.siteKey === tick.siteKey &&
            wallMs > 0 &&
            wallMs <= MAX_WALL_DELTA_MS &&
            Number.isFinite(videoMs) &&
            videoMs > 0
        ) {
            const credit =
                videoMs > wallMs * MAX_PLAYBACK_RATE
                    ? Math.min(wallMs, 10_000)
                    : videoMs;
            pendingMs += credit;
        }

        await watchTimeAccumulator.setValue({
            ...acc,
            owner,
            pendingMs,
            siteKey: tick.siteKey,
            lastTickAt: eligible ? now : null,
            lastVideoMs: eligible ? tick.currentMs : null,
            wasPaused: !eligible || tick.isPaused,
        });
        if (
            pendingMs >= 1000 &&
            (acc.nextSyncAt === undefined ||
                (pendingMs > acc.pendingMs &&
                    deadline({ ...acc, pendingMs }, now) < acc.nextSyncAt) ||
                (now >= acc.nextSyncAt && !acc.offlinePending))
        )
            await updateFlushAlarm();
    });
}

async function flushPending(reason: string): Promise<void> {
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
    const token = await backendJwt.getValue();
    if (!token || !acc.owner || acc.owner !== (await getOwner())) return;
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
            await exchangeForBackendToken(discord_token);
            const refreshed = await backendJwt.getValue();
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
            failures: 0,
            retryAfter: 0,
            lastSyncAt: now,
            pendingMs: acc.pendingMs - deltaSeconds * 1000,
            confirmed: { ...confirmed, owner: acc.owner },
        });
    } else if (result.reason === "opted_out") {
        await watchTimeAccumulator.removeValue();
        await leaderboardOptIn.setValue(false);
    } else if (result.reason === "wait") {
        await watchTimeAccumulator.setValue({
            ...frozen,
            offlinePending: false,
            failures: 0,
            retryAfter: Date.now() + (result.retryAfterSeconds ?? 900) * 1000,
        });
    }
}

// Logout removes local account data, so make one best-effort delivery first.
export function flushBeforeLogout(): Promise<void> {
    return enqueue(() => flushPending("logout"));
}

export function onHeartbeatAlarm(): Promise<void> {
    return enqueue(updateFlushAlarm);
}

let lastRecovery = -Infinity;
export function recoverWatchTime() {
    return enqueue(async () => {
        const acc = await watchTimeAccumulator.getValue();
        if (
            acc.optOutPending ||
            !acc.offlinePending ||
            Date.now() < (acc.serverRetryAt ?? 0) ||
            Date.now() - lastRecovery < 60000
        )
            return;
        lastRecovery = Date.now();
        await watchTimeAccumulator.setValue({ ...acc, retryAfter: 0 });
        await flushPending("online");
        await updateFlushAlarm();
    });
}

export function initHeartbeat(): Promise<void> {
    userStats.watch((stats, previous) => {
        if (
            stats?.tierProgress &&
            (stats.user.discordId !== previous?.user.discordId ||
                stats.tierProgress.totalSeconds !==
                    previous?.tierProgress?.totalSeconds)
        )
            void enqueue(updateFlushAlarm);
    });
    // A brief privacy toggle may happen entirely between two player polls.
    privacyEnabled.watch((enabled) => {
        if (enabled)
            void enqueue(async () => {
                const acc = await watchTimeAccumulator.getValue();
                await watchTimeAccumulator.setValue(resetBaseline(acc));
            });
    });
    leaderboardOptIn.watch((enabled) => {
        if (!enabled) void clearPendingWatchTime();
    });
    return enqueue(async () => {
        // A worker can stop after persisting confirmed consent but before
        // its storage watcher has finished clearing the old balance.
        if (
            (await watchTimeAccumulator.getValue()).optOutPending &&
            !(await leaderboardOptIn.getValue())
        ) {
            await watchTimeAccumulator.removeValue();
        }
        // Import the previous session-only balance once on upgrade.
        const old = await browser.storage.session?.get("watchtime_accumulator");
        const legacy = old?.watchtime_accumulator as
            | WatchTimeAccumulatorData
            | undefined;
        if (legacy) {
            const current = await watchTimeAccumulator.getValue();
            const owner = await getOwner();
            if (
                !current.owner &&
                owner &&
                (await leaderboardOptIn.getValue())
            ) {
                const { batches: _, ...balance } = resetBaseline(legacy);
                await watchTimeAccumulator.setValue({ ...balance, owner });
            }
            await browser.storage.session.remove("watchtime_accumulator");
        }
        await updateFlushAlarm();
    });
}

export function onSessionStart(siteKey: string): Promise<void> {
    return enqueue(async () => {
        const acc = await watchTimeAccumulator.getValue();
        await watchTimeAccumulator.setValue({ ...resetBaseline(acc), siteKey });
        await updateFlushAlarm();
    });
}

export function onSessionEnd(_reason: string): Promise<void> {
    return enqueue(async () => {
        const acc = await watchTimeAccumulator.getValue();
        await watchTimeAccumulator.setValue(resetBaseline(acc));
        await updateFlushAlarm();
    });
}

export function clearPendingWatchTime(): Promise<void> {
    return enqueue(async () => {
        await watchTimeAccumulator.removeValue();
        await updateFlushAlarm();
    });
}
