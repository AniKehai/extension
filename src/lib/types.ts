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
    episodeKey?: string;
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
    directVideo?: boolean;
    // Cover hosts include subdomains and do not grant script access.
    coverDomains?: readonly string[];
    getAnimeMetadata: () => AnimeMetadata;
    observePlayback?: () => () => void;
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
    | { type: "RETRY_WATCH_TIME" }
    | { type: "GET_USER_STATS"; verifyMembership: boolean }
    | { type: "SET_LEADERBOARD_OPT_IN"; enabled: boolean }
    | { type: "GET_PRESENCE_STATUS" }
    | { type: "GET_PLAYBACK_SETTINGS" }
    | { type: "NETWORK_RESTORED" | "RECONNECT_DISCORD" }
    | { type: "LOGIN_DISCORD" }
    | { type: "CANCEL_DISCORD_LOGIN"; tabId: number }
    | { type: "LOGOUT_DISCORD"; confirmationId?: string }
    | { type: "SET_ACTIVITY_ENABLED"; enabled: boolean }
    | { type: "SET_PRIVACY_ENABLED"; enabled: boolean }
    | { type: "SET_RESET_ACTIVITY_TIMEOUT"; value: number }
    | { type: "SET_CHECK_ACTIVITY_INTERVAL"; value: number }
    | {
          type: "STOPPED";
          playbackSession?: string;
          sampledAt?: number;
          siteKey?: string;
      }
    | { type: "FETCH_DISCORD_USER" }
    | { type: "REINJECT_CONTENT_SCRIPTS" }
    | {
          type: "INFO_UPDATE";
          playbackSession?: string;
          sampledAt?: number;
          siteKey: string;
          metadata: AnimeMetadata;
          pageUrl: string;
          isPaused?: boolean;
      }
    | {
          type: "TIME_UPDATE";
          playbackSession?: string;
          sampledAt?: number;
          siteKey: string;
          progress: ProgressStats;
      };

export interface StatusResponse {
    hasToken: boolean;
    isGatewayReady: boolean;
    authError?: string | null;
    authTabId?: number;
}

export interface LoginResponse {
    status: "token" | "pending" | "failed";
    error?: string;
}

export type LogoutResponse =
    | { status: "logged_out" }
    | {
          status: "confirmation_required";
          confirmationId: string;
          pendingSeconds: number;
      };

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

export type WatchPeriod = "daily" | "weekly" | "monthly" | "allTime";

export interface ConfirmedWatchTime {
    owner: string | null;
    at: number;
    seconds: Record<WatchPeriod, number>;
}
