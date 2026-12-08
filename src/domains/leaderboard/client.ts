/**
 * Leaderboard API Client
 * Handles leaderboard data fetching and user preferences
 */

import type {
    LeaderboardPeriod,
    LeaderboardQueryParams,
    LeaderboardResponse,
    UserPreferencesResponse,
    UserStatsResponse,
} from "@/shared/api";
import { apiClient, safeApiCall } from "@/shared/api";
import { logger } from "@/shared/logger";
import {
    backendJwt,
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

/**
 * Fetch authenticated user's stats
 */
export async function fetchUserStats(): Promise<UserStatsResponse | null> {
    const jwt = await backendJwt.getValue();
    if (!jwt) {
        logger.log("[leaderboard] No JWT available, skipping user stats fetch");
        return null;
    }

    // Guard: require discord_token to be present
    const storage = await browser.storage.local.get("discord_token");
    const token = storage.discord_token;
    if (!token || typeof token !== "string") {
        logger.log("[leaderboard] No Discord token, skipping user stats fetch");
        return null;
    }

    return safeApiCall(async () => {
        apiClient.setToken(jwt);
        const data = await apiClient.getUserStats();
        await userStatsStorage.setValue({
            ...data,
            fetchedAt: Date.now(),
        });
        return data;
    });
}

/**
 * Update leaderboard opt-in preference
 */
export async function updateLeaderboardOptIn(
    optIn: boolean,
): Promise<UserPreferencesResponse | null> {
    const jwt = await backendJwt.getValue();
    if (!jwt) {
        logger.log("[leaderboard] No JWT available, cannot update preferences");
        return null;
    }

    // Guard: require discord_token to be present
    const storage = await browser.storage.local.get("discord_token");
    const token = storage.discord_token;
    if (!token || typeof token !== "string") {
        logger.log("[leaderboard] No Discord token, cannot update preferences");
        return null;
    }

    return safeApiCall(async () => {
        apiClient.setToken(jwt);
        const data = await apiClient.updatePreferences({
            leaderboardOptIn: optIn,
        });
        // Update local storage to reflect the change immediately
        const currentStats = await userStatsStorage.getValue();
        if (currentStats) {
            await userStatsStorage.setValue({
                ...currentStats,
                leaderboardOptIn: optIn,
                fetchedAt: Date.now(),
            });
        }
        return data;
    });
}

/**
 * Refresh all leaderboard-related data
 */
export async function refreshLeaderboardData(
    period: LeaderboardPeriod = "weekly",
): Promise<void> {
    await Promise.all([
        fetchLeaderboard({ period, limit: 20 }),
        fetchUserStats(),
    ]);
}
