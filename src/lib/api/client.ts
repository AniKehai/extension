import { ApiError, ApiTransport } from "./transport";

export { ApiError } from "./transport";

import type {
    AnalyticsPingRequest,
    AuthDiscordRequest,
    AuthDiscordResponse,
    ChangelogEntry,
    ChangelogsQueryParams,
    LeaderboardQueryParams,
    LeaderboardResponse,
    PublicStatsResponse,
    UserPreferencesRequest,
    UserPreferencesResponse,
    UserStatsResponse,
    WatchTimeSyncRequest,
    WatchTimeSyncResponse,
} from "./types";

class ApiClient extends ApiTransport {
    async authDiscord(
        request: AuthDiscordRequest,
    ): Promise<AuthDiscordResponse> {
        return this.request<AuthDiscordResponse>("/v1/auth/discord", {
            method: "POST",
            body: JSON.stringify(request),
        });
    }

    async syncWatchTime(
        request: WatchTimeSyncRequest,
    ): Promise<WatchTimeSyncResponse> {
        return this.request<WatchTimeSyncResponse>("/v1/watch-time/sync", {
            method: "POST",
            body: JSON.stringify(request),
        });
    }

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

    async getUserStats(verifyMembership = false): Promise<UserStatsResponse> {
        const data = await this.request<UserStatsResponse>(
            verifyMembership
                ? "/v1/users/me/stats?verifyMembership=1"
                : "/v1/users/me/stats",
        );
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

    async sendAnalyticsPing(request: AnalyticsPingRequest): Promise<void> {
        await this.request<void>("/v1/analytics/ping", {
            method: "POST",
            body: JSON.stringify(request),
        });
    }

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

    async getPublicStats(): Promise<PublicStatsResponse> {
        return this.request<PublicStatsResponse>("/v1/stats");
    }
}

export const apiClient = new ApiClient();

export async function safeApiCall<T>(
    fn: () => Promise<T>,
    fallback: T | null = null,
): Promise<T | null> {
    try {
        return await fn();
    } catch (e) {
        if (e instanceof ApiError) {
            console.warn("[api] Call failed:", e.code, e.message);
        } else {
            console.warn("[api] Unexpected error:", e);
        }
        return fallback;
    }
}
