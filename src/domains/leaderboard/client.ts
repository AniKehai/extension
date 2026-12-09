/**
 * Leaderboard API Client
 * Handles leaderboard data fetching and user preferences
 */

import { exchangeForBackendToken } from "@/domains/discord/auth";
import type {
    LeaderboardPeriod,
    LeaderboardQueryParams,
    LeaderboardResponse,
    UserPreferencesResponse,
    UserStatsResponse,
} from "@/shared/api";
import { ApiError, apiClient, safeApiCall } from "@/shared/api";
import { logger } from "@/shared/logger";
import {
    backendJwt,
    leaderboardOptIn,
    leaderboard as leaderboardStorage,
    userStats as userStatsStorage,
} from "@/shared/storage";

// Counter to track in-flight preference updates to prevent stale overwrites
const inFlightPreferenceUpdates = 0;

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
 * Fetch authenticated user's stats with 401 recovery
 */
export async function fetchUserStats(): Promise<UserStatsResponse | null> {
    let jwt = await backendJwt.getValue();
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

    let authRecoveryAttempted = false;

    while (true) {
        try {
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
        } catch (e) {
            if (
                e instanceof ApiError &&
                e.isAuthError() &&
                !authRecoveryAttempted
            ) {
                logger.warn(
                    "[leaderboard] Auth error on fetchUserStats, attempting token recovery",
                );
                authRecoveryAttempted = true;

                // Try to recover by exchanging stored Discord token for new backend JWT
                const tokenStorage =
                    await browser.storage.local.get("discord_token");
                const discordToken = tokenStorage.discord_token;
                if (discordToken && typeof discordToken === "string") {
                    try {
                        await exchangeForBackendToken(discordToken);
                        const newJwt = await backendJwt.getValue();
                        if (newJwt) {
                            jwt = newJwt;
                            // Retry with new token
                            continue;
                        }
                    } catch (recoveryError) {
                        logger.error(
                            "[leaderboard] Token recovery failed:",
                            recoveryError,
                        );
                    }
                }

                // Recovery failed or no token available
                logger.warn("[leaderboard] Auth recovery failed, clearing JWT");
                await backendJwt.setValue(null);
                return null;
            }

            // For any other error, or auth error after recovery attempted, use safeApiCall fallback
            return safeApiCall(async () => {
                // This will just return null for any error
                throw e;
            });
        }
    }
}

/**
 * Update leaderboard opt-in preference with 401 recovery
 * Throws on error - caller handles optimistic rollback
 */
export async function updateLeaderboardOptIn(
    optIn: boolean,
): Promise<UserPreferencesResponse> {
    let jwt = await backendJwt.getValue();
    if (!jwt) {
        throw new Error("No JWT available");
    }

    // Guard: require discord_token to be present
    const storage = await browser.storage.local.get("discord_token");
    const token = storage.discord_token;
    if (!token || typeof token !== "string") {
        throw new Error("No Discord token");
    }

    let authRecoveryAttempted = false;

    while (true) {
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
        } catch (e) {
            if (
                e instanceof ApiError &&
                e.isAuthError() &&
                !authRecoveryAttempted
            ) {
                logger.warn(
                    "[leaderboard] Auth error on updateLeaderboardOptIn, attempting token recovery",
                );
                authRecoveryAttempted = true;

                // Try to recover by exchanging stored Discord token for new backend JWT
                const tokenStorage =
                    await browser.storage.local.get("discord_token");
                const discordToken = tokenStorage.discord_token;
                if (discordToken && typeof discordToken === "string") {
                    try {
                        await exchangeForBackendToken(discordToken);
                        const newJwt = await backendJwt.getValue();
                        if (newJwt) {
                            jwt = newJwt;
                            // Retry with new token
                            continue;
                        }
                    } catch (recoveryError) {
                        logger.error(
                            "[leaderboard] Token recovery failed:",
                            recoveryError,
                        );
                    }
                }

                // Recovery failed or no token available
                logger.warn("[leaderboard] Auth recovery failed, clearing JWT");
                await backendJwt.setValue(null);
                throw new Error("Authentication failed");
            }

            throw e;
        }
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
