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
    deltaSeconds: number; // 1-900
    streamId: string;
    sequence: number;
    site: string;
}

export interface TierProgress {
    totalSeconds: number;
    nextTierSeconds: number | null;
}

export interface WatchTimeSyncResponse {
    tierProgress?: TierProgress;
    accepted: boolean;
    addedSeconds: number;
    reason?: "opted_out" | "wait";
    retryAfterSeconds?: number;
    replayed?: boolean;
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
    tierProgress?: TierProgress;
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
