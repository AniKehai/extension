import type { UserStatsStorageData } from "@/shared/storage/leaderboard";

export type WatchPeriod = "daily" | "weekly" | "monthly" | "allTime";

export interface ConfirmedWatchTime {
    owner: string | null;
    at: number;
    seconds: Record<WatchPeriod, number>;
}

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
