import { ApiError, ApiTransport } from "./transport";

export { ApiError } from "./transport";

/**
 * Typed API Client for AniKehai Backend
 * Target: https://api.anikehai.workers.dev
 * Offline-resilient: core Discord RP works 100% if unset/unreachable
 */

import type {
    AnalyticsPingRequest,
    AuthDiscordRequest,
    AuthDiscordResponse,
    ChangelogEntry,
    ChangelogsQueryParams,
    LeaderboardQueryParams,
    LeaderboardResponse,
    PublicStatsResponse,
    TelemetryIngestRequest,
    TelemetryIngestResponse,
    UserPreferencesRequest,
    UserPreferencesResponse,
    UserStatsResponse,
    WatchTimeSyncRequest,
    WatchTimeSyncResponse,
} from "./types";

class ApiClient extends ApiTransport {
    // ========== Auth ==========

    async authDiscord(
        request: AuthDiscordRequest,
    ): Promise<AuthDiscordResponse> {
        return this.request<AuthDiscordResponse>("/v1/auth/discord", {
            method: "POST",
            body: JSON.stringify(request),
        });
    }

    // ========== Watch Time ==========

    async syncWatchTime(
        request: WatchTimeSyncRequest,
    ): Promise<WatchTimeSyncResponse> {
        return this.request<WatchTimeSyncResponse>("/v1/watch-time/sync", {
            method: "POST",
            body: JSON.stringify(request),
        });
    }

    // ========== Leaderboard ==========

    async getLeaderboard(
        params: LeaderboardQueryParams = {},
    ): Promise<LeaderboardResponse> {
        const searchParams = new URLSearchParams();
        if (params.period) searchParams.set("period", params.period);
        if (params.periodKey) searchParams.set("periodKey", params.periodKey);
        if (params.limit) searchParams.set("limit", String(params.limit));

        const query = searchParams.toString();
        return this.request<LeaderboardResponse>(
            `/v1/leaderboard${query ? `?${query}` : ""}`,
        );
    }

    // ========== User Preferences ==========

    async updatePreferences(
        request: UserPreferencesRequest,
    ): Promise<UserPreferencesResponse> {
        return this.request<UserPreferencesResponse>(
            "/v1/users/me/preferences",
            {
                method: "PATCH",
                body: JSON.stringify(request),
            },
        );
    }

    // ========== User Stats ==========

    async getUserStats(): Promise<UserStatsResponse> {
        const data =
            await this.request<UserStatsResponse>("/v1/users/me/stats");
        if (data.stats) {
            for (const period of [
                "daily",
                "weekly",
                "monthly",
                "allTime",
            ] as const) {
                const rawRank = data.stats[period].rank;
                data.stats[period].rank =
                    rawRank !== null && rawRank !== undefined
                        ? Number(rawRank)
                        : null;
            }
        }
        return data;
    }

    // ========== Analytics / Telemetry ==========

    async sendAnalyticsPing(request: AnalyticsPingRequest): Promise<void> {
        await this.request<void>("/v1/analytics/ping", {
            method: "POST",
            body: JSON.stringify(request),
        });
    }

    async sendTelemetryIngest(
        request: TelemetryIngestRequest,
    ): Promise<TelemetryIngestResponse> {
        return this.request<TelemetryIngestResponse>("/v1/telemetry/ingest", {
            method: "POST",
            body: JSON.stringify(request),
        });
    }

    // ========== Changelogs ==========

    async getChangelogs(
        params: ChangelogsQueryParams = {},
    ): Promise<ChangelogEntry[]> {
        const searchParams = new URLSearchParams();
        if (params.limit) searchParams.set("limit", String(params.limit));

        const query = searchParams.toString();
        return this.request<ChangelogEntry[]>(
            `/v1/changelogs${query ? `?${query}` : ""}`,
        );
    }

    // ========== Public Stats ==========

    async getPublicStats(): Promise<PublicStatsResponse> {
        return this.request<PublicStatsResponse>("/v1/stats");
    }
}

// Singleton instance
export const apiClient = new ApiClient();

// Helper for offline-resilient calls
export async function safeApiCall<T>(
    fn: () => Promise<T>,
    fallback: T | null = null,
): Promise<T | null> {
    try {
        return await fn();
    } catch (e) {
        if (e instanceof ApiError) {
            // Log but don't throw - core functionality must work offline
            console.warn("[api] Call failed:", e.code, e.message);
        } else {
            console.warn("[api] Unexpected error:", e);
        }
        return fallback;
    }
}
