/**
 * Typed API Client for AniKehai Backend
 * Target: https://api.anikehai.workers.dev
 * Offline-resilient: core Discord RP works 100% if unset/unreachable
 */

import type {
    AnalyticsPingRequest,
    ApiErrorResponse,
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

// Base URL from build-time env var with fallback
const DEFAULT_API_BASE = "https://api.anikehai.workers.dev";
const API_BASE =
    (import.meta.env.WXT_API_BASE_URL as string | undefined) ??
    DEFAULT_API_BASE;

export class ApiError extends Error {
    readonly status: number;
    readonly code: string;

    constructor(status: number, code: string, message: string) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
    }

    static fromResponse(status: number, data: unknown): ApiError {
        const err = data as Partial<ApiErrorResponse> | null;
        return new ApiError(
            status,
            err?.error?.code ?? "API_ERROR",
            err?.error?.message ?? "Unknown error",
        );
    }

    static networkError(message: string): ApiError {
        return new ApiError(0, "NETWORK_ERROR", message);
    }

    isAuthError(): boolean {
        return this.status === 401 || this.status === 403;
    }

    isRateLimited(): boolean {
        return this.status === 429;
    }

    isServerError(): boolean {
        return this.status >= 500;
    }

    isNetworkError(): boolean {
        return this.status === 0;
    }
}

interface RequestOptions extends RequestInit {
    timeoutMs?: number;
}

class ApiClient {
    private baseUrl: string;
    private jwt: string | null = null;

    constructor(baseUrl: string = API_BASE) {
        this.baseUrl = baseUrl;
    }

    setToken(token: string | null): void {
        this.jwt = token;
    }

    getToken(): string | null {
        return this.jwt;
    }

    hasToken(): boolean {
        return this.jwt !== null;
    }

    private buildHeaders(init?: RequestInit): Headers {
        const headers = new Headers(init?.headers);
        headers.set("Content-Type", "application/json");
        if (this.jwt) {
            headers.set("Authorization", `Bearer ${this.jwt}`);
        }
        return headers;
    }

    private async request<T>(path: string, init?: RequestOptions): Promise<T> {
        const { timeoutMs = 10_000, ...fetchInit } = init ?? {};
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

        try {
            const res = await fetch(`${this.baseUrl}${path}`, {
                ...fetchInit,
                headers: this.buildHeaders(fetchInit),
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            if (!res.ok) {
                let errorData: unknown;
                try {
                    errorData = await res.json();
                } catch {
                    errorData = null;
                }
                throw ApiError.fromResponse(res.status, errorData);
            }

            // Handle 204 No Content
            if (res.status === 204) {
                return undefined as T;
            }

            return (await res.json()) as T;
        } catch (e) {
            clearTimeout(timeoutId);
            if (e instanceof ApiError) {
                throw e;
            }
            if (e instanceof DOMException && e.name === "AbortError") {
                throw ApiError.networkError("Request timeout");
            }
            throw ApiError.networkError(
                e instanceof Error ? e.message : "Failed to fetch",
            );
        }
    }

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
    if (!API_BASE || API_BASE === DEFAULT_API_BASE) {
        // Allow calls even with default URL - only skip if explicitly empty
    }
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
