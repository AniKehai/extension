import type { WatchTimeAccumulatorData } from "@/shared/storage";
import type { UserStatsStorageData } from "@/shared/storage/leaderboard";
import type { ConfirmedWatchTime, WatchPeriod } from "@/shared/types";

export function periodStart(period: WatchPeriod, timestamp: number): number {
    const date = new Date(timestamp);
    date.setUTCHours(0, 0, 0, 0);
    switch (period) {
        case "weekly":
            date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
            break;
        case "monthly":
            date.setUTCDate(1);
            break;
        case "allTime":
            return 0;
    }
    return date.getTime();
}

export function confirmedSeconds(
    period: WatchPeriod,
    cached: UserStatsStorageData | null,
    confirmed: ConfirmedWatchTime | undefined,
    now: number,
): number {
    const start = periodStart(period, now);
    const cachedSeconds =
        cached && cached.fetchedAt >= start
            ? (cached.stats?.[period]?.watchSeconds ?? 0)
            : 0;
    const local =
        confirmed &&
        confirmed.at >= start &&
        (!cached || confirmed.owner === cached.user.discordId)
            ? (confirmed.seconds?.[period] ?? 0)
            : 0;
    return Math.max(
        0,
        Number.isFinite(cachedSeconds) ? cachedSeconds : 0,
        Number.isFinite(local) ? local : 0,
    );
}

export function acknowledgeTime(
    cached: UserStatsStorageData | null,
    previous: ConfirmedWatchTime | undefined,
    added: number,
    now: number,
): ConfirmedWatchTime {
    const total = (period: WatchPeriod) =>
        confirmedSeconds(period, cached, previous, now) + added;
    return {
        owner: cached?.user.discordId ?? previous?.owner ?? null,
        at: now,
        seconds: {
            daily: total("daily"),
            weekly: total("weekly"),
            monthly: total("monthly"),
            allTime: total("allTime"),
        },
    };
}

const MAX_DELTA_SECONDS = 900;
export const SYNC_MS = MAX_DELTA_SECONDS * 1000;
export const SERVER_SYNC_GRACE_SECONDS = 5;

// At accelerated playback the full balance may exceed the server allowance.
// Schedule against the exact threshold so the deadline stops moving.
export function tierBatch(acc: WatchTimeAccumulatorData): number | undefined {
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

export function batchSize(acc: WatchTimeAccumulatorData): number {
    return (
        acc.sendingSeconds ??
        Math.min(Math.floor(acc.pendingMs / 1000), MAX_DELTA_SECONDS)
    );
}

export function earliestUpload(acc: WatchTimeAccumulatorData): number {
    const allowedAt =
        acc.lastSyncAt === undefined
            ? 0
            : acc.lastSyncAt +
              ((tierBatch(acc) ?? batchSize(acc)) - SERVER_SYNC_GRACE_SECONDS) *
                  1000;
    return Math.max(allowedAt, acc.retryAfter ?? 0, acc.serverRetryAt ?? 0);
}

export function recoveryTime(acc: WatchTimeAccumulatorData): number | null {
    if (
        acc.optOutPending ||
        acc.pendingMs < 1000 ||
        !(acc.failures || acc.offlinePending)
    )
        return null;
    // Only the local backoff can be shortened. Keep server and playback limits.
    return Math.max(
        earliestUpload({ ...acc, retryAfter: 0 }),
        acc.recoveryAfter ?? 0,
    );
}

// Elapsed wall time and accumulated playback are two ways to reach the
// same deadline. Never restart the countdown after a pause or worker restart.
export function deadline(acc: WatchTimeAccumulatorData, now: number): number {
    const remaining = tierBatch(acc) ? 0 : Math.max(0, SYNC_MS - acc.pendingMs);
    return Math.max(
        earliestUpload(acc),
        Math.min(acc.nextSyncAt ?? Infinity, now + remaining),
    );
}
