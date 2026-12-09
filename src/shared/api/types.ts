/**
 * API Request/Response Types
 * Matches the Cloudflare Workers API at https://api.anikehai.workers.dev
 */

// Auth
export interface AuthDiscordRequest {
    accessToken: string;
}

export interface AuthDiscordResponse {
    token: string;
    user: {
        discordId: string;
        username: string;
        globalName: string | null;
        avatarUrl: string | null;
        leaderboardOptIn: boolean;
        isGuildMember: boolean;
    };
}

// Watch Time
export interface WatchTimeSyncRequest {
    deltaSeconds: number; // 1-180
    site: string;
}

export interface WatchTimeSyncResponse {
    accepted: boolean;
    addedSeconds: number;
    reason?: "opted_out";
}

// Leaderboard
export type LeaderboardPeriod = "daily" | "weekly" | "monthly" | "all_time";

export interface LeaderboardQueryParams {
    period?: LeaderboardPeriod;
    periodKey?: string;
    limit?: number; // 1-20
}

export interface LeaderboardEntry {
    discordId: string;
    username: string;
    globalName: string | null;
    avatarHash: string | null;
    watchSeconds: number;
    rank: number;
}

export interface LeaderboardResponse {
    period: LeaderboardPeriod;
    periodKey: string;
    entries: LeaderboardEntry[];
}

// User Preferences
export interface UserPreferencesRequest {
    leaderboardOptIn: boolean;
}

export interface UserPreferencesResponse {
    leaderboardOptIn: boolean;
}

// User Stats
export interface UserPeriodStat {
    periodKey: string;
    watchSeconds: number;
    rank: number | null;
}

export interface UserStatsResponse {
    isGuildMember: boolean;
    leaderboardOptIn: boolean;
    inviteUrl: string | null;
    stats: {
        daily: UserPeriodStat;
        weekly: UserPeriodStat;
        monthly: UserPeriodStat;
        allTime: UserPeriodStat;
    } | null;
    user: {
        discordId: string;
        username: string;
        globalName: string | null;
        avatarUrl: string | null;
    };
}

// Analytics / Telemetry
export interface AnalyticsPingRequest {
    installId: string; // UUID
    browser?: string;
    extensionVersion?: string;
    os?: string;
    site?: string;
}

// Telemetry Ingest (batched)
export interface TelemetryIngestRequest {
    events: Array<{
        type: "install" | "update" | "session_ping" | "site_usage";
        site_key?: string;
        utc_hour: number;
        browser: string;
        ext_version: string;
    }>;
    errors: Array<{
        fingerprint: string;
        entrypoint:
            | "background"
            | "content"
            | "popup"
            | "welcome"
            | "changelog";
        site_key?: string;
        action: string;
        message: string;
        stack_sample?: string;
        ext_version: string;
    }>;
}

export interface TelemetryIngestResponse {
    success: boolean;
    events_ingested: number;
    errors_ingested: number;
}

// Changelogs
export interface ChangelogEntry {
    id: number;
    version: string;
    title: string;
    publishedAt: string; // ISO datetime
    changes: {
        added: string[];
        fixed: string[];
        improved: string[];
    };
}

export interface ChangelogsQueryParams {
    limit?: number; // 1-50
}

// Public Stats
export interface PublicStatsResponse {
    dailyActiveUsers: number;
    weeklyActiveUsers: number;
}

// Error Response
export interface ApiErrorResponse {
    error: {
        code: string;
        message: string;
    };
}
