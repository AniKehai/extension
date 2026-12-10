export type TabId = number & { __brand: "TabId" };

export interface StoppedState {
    type: "STOPPED";
}

export interface ActiveState {
    type: "WATCHING" | "PAUSED";
    title: string;
    episode: string;
    episodeName?: string;
    coverUrl: string;
    currentMs: number;
    durationMs: number;
    activityName?: string;
}

export type PlaybackState = StoppedState | ActiveState;

export interface AnimeMetadata {
    title: string | null | undefined;
    episode: string | null | undefined;
    episodeName?: string | null | undefined;
    coverUrl: string | null | undefined;
}

export interface ProgressStats {
    currentMs: number | null | undefined;
    durationMs: number | null | undefined;
    isPaused: boolean | null | undefined;
}

export interface AnimeSite {
    domains: string[];
    iframe_src: string[];
    getAnimeMetadata: () => AnimeMetadata;
    getProgressStats: () => ProgressStats;
    displayName?: string;
}

export interface AnimeState {
    title: string;
    episode: string;
    episodeName?: string;
    coverUrl: string;
    isPaused: boolean;
    currentMs: number;
    durationMs: number;
    /** Whether Discord should receive timestamps (progress bar). Defaults to true. */
    showProgress?: boolean;
    activityName?: string;
    siteKey?: string;
    siteName?: string;
    pageUrl?: string;
    updatedAt?: number;
}

export type ViewName = "home" | "presence" | "sites" | "account";

export type RuntimeMessage =
    | { type: "GET_STATUS" }
    | { type: "LOGIN_DISCORD" }
    | { type: "LOGOUT_DISCORD" }
    | { type: "SET_ACTIVITY_ENABLED"; enabled: boolean }
    | { type: "SET_PRIVACY_ENABLED"; enabled: boolean }
    | { type: "SET_RESET_ACTIVITY_TIMEOUT"; value: number }
    | { type: "SET_CHECK_ACTIVITY_INTERVAL"; value: number }
    | { type: "STOPPED" }
    | { type: "FETCH_ANILIST"; anilistId: number }
    | { type: "FETCH_ANILIST_BY_TITLE"; title: string }
    | { type: "FETCH_DISCORD_USER" }
    | { type: "REINJECT_CONTENT_SCRIPTS" }
    | {
          type: "INFO_UPDATE";
          siteKey: string;
          metadata: AnimeMetadata;
          pageUrl: string;
          isPaused?: boolean;
      }
    | {
          type: "TIME_UPDATE";
          siteKey: string;
          progress: ProgressStats;
      };

export interface StatusResponse {
    hasToken: boolean;
    isGatewayReady: boolean;
    activityEnabled?: boolean;
    privacyEnabled?: boolean;
    authError?: string | null;
    currentAnime: AnimeState | null;
    resetActivityTimeout?: number;
    checkActivityInterval?: number;
}

export interface LoginResponse {
    status: "token" | "pending" | "failed";
    error?: string;
}

export interface SimpleResponse {
    success: boolean;
}

export interface DiscordUser {
    id: string;
    username: string;
    global_name?: string | null;
    avatar?: string | null;
    discriminator: string;
    public_flags?: number;
    flags?: number;
    banner?: string | null;
    accent_color?: number | null;
    locale?: string;
    mfa_enabled?: boolean;
    premium_type?: number;
}

export interface UserPeriodStat {
    periodKey: string;
    watchSeconds: number;
    rank: number | null;
}

export interface UserStatsStorageData {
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
    fetchedAt: number;
}
