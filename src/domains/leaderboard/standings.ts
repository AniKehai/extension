import {
    apiClient,
    type LeaderboardPeriod,
    type LeaderboardQueryParams,
    type LeaderboardResponse,
    safeApiCall,
} from "@/shared/api";
import { leaderboard } from "@/shared/storage";
import type { LeaderboardStorageData } from "@/shared/storage/leaderboard";
import { periodStart } from "./watchTotals";

const recent = new Map<LeaderboardPeriod, LeaderboardStorageData>();
const pending = new Map<string, Promise<LeaderboardResponse | null>>();

export function fetchLeaderboard(params: LeaderboardQueryParams = {}) {
    const period = params.period ?? "weekly";
    const now = Date.now();
    const start = periodStart(period === "all_time" ? "allTime" : period, now);
    const key = JSON.stringify([period, params.limit, params.periodKey, start]);
    const existing = pending.get(key);
    if (existing) return existing;

    const request = safeApiCall(async () => {
        if (!params.periodKey) {
            const cached = recent.get(period) ?? (await leaderboard.getValue());
            if (
                cached?.period === period &&
                cached.limit === params.limit &&
                cached.periodKey &&
                cached.fetchedAt >= start &&
                cached.fetchedAt <= now &&
                now - cached.fetchedAt < 300000
            ) {
                recent.set(period, cached);
                return { ...cached, periodKey: cached.periodKey };
            }
        }
        const data = await apiClient.getLeaderboard(params);
        if (data.period !== period)
            throw new Error("Unexpected leaderboard period");
        if (!params.periodKey) {
            const entry = { ...data, limit: params.limit, fetchedAt: now };
            recent.set(period, entry);
            await leaderboard.setValue(entry);
        }
        return data;
    }).finally(() => pending.delete(key));
    pending.set(key, request);
    return request;
}
