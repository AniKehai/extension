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
import { acknowledgeTime } from "./watchTotals";

const ALARM_NAME = "leaderboard_heartbeat";
const MIN_BATCH_SECONDS = 10;
const MAX_DELTA_SECONDS = 180;
const SERVER_SYNC_GRACE_SECONDS = 5;
const EAGER_FLUSH_MS = 150_000;
const MAX_WALL_DELTA_MS = 30_000;
const MAX_PLAYBACK_RATE = 2.5;

type Batch = NonNullable<WatchTimeAccumulatorData["batches"]>[number];
type Tick = {
    currentMs: number;
    isPaused: boolean;
    isActiveTab: boolean;
    siteKey: string;
};

let queue = Promise.resolve();

function enqueue(operation: () => Promise<void>): Promise<void> {
    queue = queue.then(operation).catch((error: unknown) => {
        logger.error("[watch-time]", error);
    });
    return queue;
}

function getBatches(acc: WatchTimeAccumulatorData): Batch[] {
    // Older workers stored one pending balance on the playback baseline.
    return (
        acc.batches ??
        (acc.pendingMs > 0
            ? [{ siteKey: acc.siteKey ?? "unknown", pendingMs: acc.pendingMs }]
            : [])
    );
}

function save(acc: WatchTimeAccumulatorData, batches: Batch[]): Promise<void> {
    return watchTimeAccumulator.setValue({
        ...acc,
        batches,
        pendingMs: batches.reduce((total, batch) => total + batch.pendingMs, 0),
    });
}

function resetBaseline(
    acc: WatchTimeAccumulatorData,
): WatchTimeAccumulatorData {
    return {
        ...acc,
        siteKey: null,
        lastTickAt: null,
        lastVideoMs: null,
        wasPaused: true,
    };
}

async function updateFlushAlarm(): Promise<void> {
    const acc = await watchTimeAccumulator.getValue();
    const pending = getBatches(acc).some((batch) => batch.pendingMs >= 1000);
    const existing = await browser.alarms.get(ALARM_NAME);
    if (pending && !existing) {
        await browser.alarms.create(ALARM_NAME, { periodInMinutes: 3 });
    } else if (!pending && existing) {
        await browser.alarms.clear(ALARM_NAME);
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
        const eligible =
            activeSession &&
            activity &&
            optedIn &&
            !privacy &&
            token &&
            tick.isActiveTab &&
            !disabled.includes(tick.siteKey);
        // No baseline to clear and no credit to record. Pending retries use the alarm.
        if (!eligible && acc.lastTickAt === null && acc.lastVideoMs === null)
            return;
        const batches = getBatches(acc);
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
            const batch = batches.find(
                (entry) => entry.siteKey === tick.siteKey,
            );
            if (batch) {
                batch.pendingMs += credit;
            } else {
                batches.push({ siteKey: tick.siteKey, pendingMs: credit });
            }
        }

        await save(
            {
                ...acc,
                siteKey: tick.siteKey,
                lastTickAt: eligible ? now : null,
                lastVideoMs: eligible ? tick.currentMs : null,
                wasPaused: !eligible || tick.isPaused,
            },
            batches,
        );

        if (batches.some((batch) => batch.pendingMs >= EAGER_FLUSH_MS)) {
            // Use the scheduled retry when a request has already failed.
            if (now >= (acc.retryAfter ?? 0)) {
                await flushPending("threshold");
            }
        }
        await updateFlushAlarm();
    });
}

async function flushPending(
    reason: string,
    minimum = MIN_BATCH_SECONDS,
): Promise<void> {
    const acc = await watchTimeAccumulator.getValue();
    const batches = getBatches(acc);
    const batch = batches.find((entry) => entry.pendingMs >= minimum * 1000);
    if (
        !batch ||
        Date.now() < (acc.retryAfter ?? 0) ||
        !(await leaderboardOptIn.getValue())
    )
        return;

    if (globalThis.navigator?.onLine === false) return;
    const token = await backendJwt.getValue();
    if (!token) return;

    const batchSeconds = Math.min(
        Math.floor(batch.pendingMs / 1000),
        MAX_DELTA_SECONDS,
    );
    // Let the server's elapsed-time allowance recover before sending another
    // batch. Sending too early would get the excess discarded by the server.
    if (
        acc.lastSyncAt !== undefined &&
        Math.floor((Date.now() - acc.lastSyncAt) / 1000) +
            SERVER_SYNC_GRACE_SECONDS <
            batchSeconds
    )
        return;

    const deltaSeconds = batchSeconds;
    const send = (jwt: string) => {
        apiClient.setToken(jwt);
        return apiClient.syncWatchTime({ deltaSeconds, site: batch.siteKey });
    };

    const cached = await userStats.getValue();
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
                !(await leaderboardOptIn.getValue())
            ) {
                throw error;
            }
            return send(refreshed);
        });
    } catch (error) {
        await watchTimeAccumulator.setValue({
            ...acc,
            retryAfter: Date.now() + 60_000,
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
        // The server can cap accepted time. Retrying an accepted batch
        // would apply the same watch interval more than once.
        batch.pendingMs -= deltaSeconds * 1000;
        await save(
            {
                ...acc,
                retryAfter: 0,
                lastSyncAt: Date.now(),
                confirmed: acknowledgeTime(
                    cached,
                    acc.confirmed,
                    result.addedSeconds,
                    Date.now(),
                ),
            },
            batches.filter((entry) => entry.pendingMs > 0),
        );
    } else if (result.reason === "opted_out") {
        await save(resetBaseline(acc), []);
    }
}

export function flushWatchTime(
    reason: string,
    forceSmallBatch = false,
): Promise<void> {
    return enqueue(async () => {
        await flushPending(reason, forceSmallBatch ? 1 : MIN_BATCH_SECONDS);
        await updateFlushAlarm();
    });
}

export function onHeartbeatAlarm(): Promise<void> {
    return flushWatchTime("alarm", true);
}

export function initHeartbeat(): Promise<void> {
    // A brief privacy toggle may happen entirely between two player polls.
    privacyEnabled.watch((enabled) => {
        if (enabled)
            void enqueue(async () => {
                const acc = await watchTimeAccumulator.getValue();
                await save(resetBaseline(acc), getBatches(acc));
            });
    });
    leaderboardOptIn.watch((enabled) => {
        if (!enabled) void clearPendingWatchTime();
    });
    return enqueue(updateFlushAlarm);
}

export function onSessionStart(siteKey: string): Promise<void> {
    return enqueue(async () => {
        const acc = await watchTimeAccumulator.getValue();
        await save({ ...resetBaseline(acc), siteKey }, getBatches(acc));
        await updateFlushAlarm();
    });
}

export function onSessionEnd(reason: string): Promise<void> {
    return enqueue(async () => {
        const acc = await watchTimeAccumulator.getValue();
        await save(resetBaseline(acc), getBatches(acc));
        await flushPending(
            reason,
            reason === "timeout" || reason === "tab_hidden"
                ? MIN_BATCH_SECONDS
                : 1,
        );
        await updateFlushAlarm();
    });
}

export function clearPendingWatchTime(): Promise<void> {
    return enqueue(async () => {
        await watchTimeAccumulator.removeValue();
        await updateFlushAlarm();
    });
}
