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
    leaderboardOptIn,
    leaderboard as leaderboardStorage,
    userStats as userStatsStorage,
} from "@/shared/storage";

// Counter to track in-flight preference updates to prevent stale overwrites
let inFlightPreferenceUpdates = 0;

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
        // Sync leaderboardOptIn from server if no in-flight preference update
        if (inFlightPreferenceUpdates === 0) {
            await leaderboardOptIn.setValue(data.leaderboardOptIn);
        }
        return data;
    });
}

/**
 * Update leaderboard opt-in preference
 * Throws on error - caller handles optimistic rollback
 */
export async function updateLeaderboardOptIn(
    optIn: boolean,
): Promise<UserPreferencesResponse> {
    const jwt = await backendJwt.getValue();
    if (!jwt) {
        throw new Error("No JWT available");
    }

    // Guard: require discord_token to be present
    const storage = await browser.storage.local.get("discord_token");
    const token = storage.discord_token;
    if (!token || typeof token !== "string") {
        throw new Error("No Discord token");
    }

    inFlightPreferenceUpdates++;
    try {
        apiClient.setToken(jwt);
        const data = await apiClient.updatePreferences({
            leaderboardOptIn: optIn,
        });
        // Persist the confirmed server value
        await leaderboardOptIn.setValue(data.leaderboardOptIn);
        // Update userStats cache if it exists
        const currentStats = await userStatsStorage.getValue();
        if (currentStats) {
            await userStatsStorage.setValue({
                ...currentStats,
                leaderboardOptIn: data.leaderboardOptIn,
                fetchedAt: Date.now(),
            });
        }
        return data;
    } finally {
        inFlightPreferenceUpdates--;
    }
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
