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
    anilistId?: number;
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
    /** Also scrape progress from a direct video in the main page. */
    directVideo?: boolean;
    /** Trusted HTTPS cover hosts, including their subdomains. Does not grant script access. */
    coverDomains?: readonly string[];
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
    | { type: "GET_USER_STATS"; verifyMembership: boolean }
    | { type: "SET_LEADERBOARD_OPT_IN"; enabled: boolean }
    | { type: "GET_PRESENCE_STATUS" }
    | { type: "GET_PLAYBACK_SETTINGS" }
    | { type: "NETWORK_RESTORED" | "RECONNECT_DISCORD" }
    | { type: "LOGIN_DISCORD" }
    | { type: "LOGOUT_DISCORD" }
    | { type: "SET_ACTIVITY_ENABLED"; enabled: boolean }
    | { type: "SET_PRIVACY_ENABLED"; enabled: boolean }
    | { type: "SET_RESET_ACTIVITY_TIMEOUT"; value: number }
    | { type: "SET_CHECK_ACTIVITY_INTERVAL"; value: number }
    | { type: "STOPPED"; sampledAt?: number; siteKey?: string }
    | { type: "FETCH_DISCORD_USER" }
    | { type: "REINJECT_CONTENT_SCRIPTS" }
    | {
          type: "INFO_UPDATE";
          sampledAt?: number;
          siteKey: string;
          metadata: AnimeMetadata;
          pageUrl: string;
          isPaused?: boolean;
      }
    | {
          type: "TIME_UPDATE";
          sampledAt?: number;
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
