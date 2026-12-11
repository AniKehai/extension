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
        const data = await apiClient.getLeaderboard(params);
        await leaderboardStorage.setValue({
            period: params.period ?? "weekly",
            entries: data.entries,
            fetchedAt: Date.now(),
        });
        return data;
    });
}

let preferenceRevision = 0;
let preferenceWrites = 0;

async function authenticated<T>(operation: () => Promise<T>): Promise<T> {
    const jwt = await backendJwt.getValue();
    const { discord_token: token } =
        await browser.storage.local.get("discord_token");
    if (!jwt || typeof token !== "string" || !token)
        throw new Error("Sign in to Discord first.");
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

export async function fetchUserStats(): Promise<UserStatsResponse | null> {
    const revision = preferenceRevision;
    const owner = await browser.storage.local.get("discord_token");
    if (!owner.discord_token) return null;
    return safeApiCall(async () => {
        const data = await authenticated(() => apiClient.getUserStats());
        const current = await browser.storage.local.get("discord_token");
        if (current.discord_token !== owner.discord_token) return null;
        if (!preferenceWrites && revision === preferenceRevision) {
            await leaderboardOptIn.setValue(data.leaderboardOptIn);
            await userStatsStorage.setValue({ ...data, fetchedAt: Date.now() });
        }
        return data;
    });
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
    }
}
