import { hasActiveSession } from "@/domains/playback";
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
import { updateFlushAlarm } from "./syncAlarm";
import { deadline } from "./syncSchedule";
import { flushPending } from "./syncUpload";
import { enqueue, getOwner, resetBaseline } from "./watchTimeQueue";

const MAX_WALL_DELTA_MS = 30_000;
const MAX_PLAYBACK_RATE = 2.5;

type Tick = {
    currentMs: number;
    isPaused: boolean;
    isActiveTab: boolean;
    siteKey: string;
};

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
