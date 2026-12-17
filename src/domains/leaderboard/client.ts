/**
 * Leaderboard API Client
 * Handles leaderboard data fetching and user preferences
 */

import { exchangeForBackendToken } from "@/domains/discord/tokens";
import type {
    LeaderboardQueryParams,
    LeaderboardResponse,
    UserPreferencesResponse,
    UserStatsResponse,
} from "@/shared/api";
import { ApiError, apiClient, safeApiCall } from "@/shared/api";
import {
    backendJwt,
    leaderboardOptIn,
    leaderboard as leaderboardStorage,
    userStats as userStatsStorage,
} from "@/shared/storage";

/**
 * Fetch public leaderboard for a given period
 */
export async function fetchLeaderboard(
    params: LeaderboardQueryParams = {},
): Promise<LeaderboardResponse | null> {
    return safeApiCall(async () => {
        const cached = await leaderboardStorage.getValue();
        if (
            cached?.period === (params.period ?? "weekly") &&
            !params.periodKey &&
            cached.limit === params.limit &&
            cached.periodKey &&
            Date.now() - cached.fetchedAt < 300000
        ) {
            return { ...cached, periodKey: cached.periodKey };
        }
        const data = await apiClient.getLeaderboard(params);
        if (!params.periodKey)
            await leaderboardStorage.setValue({
                limit: params.limit,
                periodKey: data.periodKey,
                period: params.period ?? "weekly",
                entries: data.entries,
                fetchedAt: Date.now(),
            });
        return data;
    });
}

let preferenceRevision = 0;
let preferenceWrites = 0;

async function authenticated<T>(
    operation: () => Promise<T>,
    expectedOwner?: string,
): Promise<T | null> {
    const jwt = await backendJwt.getValue();
    const { discord_token: token } =
        await browser.storage.local.get("discord_token");
    // Discord signs in before the backend exchange completes. The JWT
    // watcher refreshes stats once the session is ready.
    if (
        !jwt ||
        typeof token !== "string" ||
        !token ||
        (expectedOwner !== undefined && token !== expectedOwner)
    )
        return null;
    apiClient.setToken(jwt);
    try {
        return await operation();
    } catch (error) {
        if (!(error instanceof ApiError && error.isAuthError())) throw error;
        await exchangeForBackendToken(token);
        const refreshed = await backendJwt.getValue();
        const current = await browser.storage.local.get("discord_token");
        if (!refreshed || current.discord_token !== token) throw error;
        apiClient.setToken(refreshed);
        return operation();
    }
}

let pendingStats:
    | {
          verifyMembership: boolean;
          owner: string;
          revision: number;
          request: Promise<UserStatsResponse | null>;
      }
    | undefined;

export async function fetchUserStats(
    verifyMembership = false,
): Promise<UserStatsResponse | null> {
    const revision = preferenceRevision;
    const owner = await browser.storage.local.get("discord_token");
    const token = owner.discord_token;
    if (typeof token !== "string" || !token) return null;
    if (pendingStats?.owner === token && pendingStats.revision === revision) {
        if (!verifyMembership || pendingStats.verifyMembership)
            return pendingStats.request;
        // Serialize behind an ordinary read so its stale result cannot win.
        await pendingStats.request;
        if (
            (await browser.storage.local.get("discord_token")).discord_token !==
            token
        )
            return null;
        return fetchUserStats(true);
    }
    const request = safeApiCall(async () => {
        const data = await authenticated(
            () => apiClient.getUserStats(verifyMembership),
            token,
        );
        if (!data) return null;
        const current = await browser.storage.local.get("discord_token");
        if (current.discord_token !== owner.discord_token) return null;
        if (!preferenceWrites && revision === preferenceRevision) {
            await leaderboardOptIn.setValue(data.leaderboardOptIn);
            await userStatsStorage.setValue({ ...data, fetchedAt: Date.now() });
        }
        return data;
    }).finally(() => {
        if (pendingStats?.request === request) pendingStats = undefined;
    });
    pendingStats = { verifyMembership, owner: token, revision, request };
    return request;
}

export async function updateLeaderboardOptIn(
    optIn: boolean,
): Promise<UserPreferencesResponse> {
    preferenceRevision++;
    preferenceWrites++;
    try {
        const data = await authenticated(() =>
            apiClient.updatePreferences({ leaderboardOptIn: optIn }),
        );
        if (!data) throw new Error("Sign in to Discord first.");
        await leaderboardOptIn.setValue(data.leaderboardOptIn);
        const stats = await userStatsStorage.getValue();
        if (stats)
            await userStatsStorage.setValue({
                ...stats,
                leaderboardOptIn: data.leaderboardOptIn,
            });
        return data;
    } finally {
        preferenceWrites--;
        preferenceRevision++;
    }
}
