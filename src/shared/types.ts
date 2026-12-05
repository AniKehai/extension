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
    activityName?: string;
}

export type EntrypointName = "background" | "content" | "popup" | "welcome";

export interface SerializedError {
    name: string;
    message: string;
    stack?: string;
}

export interface ExtensionBreadcrumb {
    timestamp: number;
    entrypoint: EntrypointName;
    category: string;
    level: "debug" | "info" | "warning" | "error";
    message: string;
    data?: Record<string, string | number | boolean>;
}

export interface ErrorContext {
    entrypoint: EntrypointName;
    site?: string;
    action: string;
    extra?: Record<string, unknown>;
}

export type ViewName = "home" | "settings";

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
      }
    | {
          type: "TIME_UPDATE";
          siteKey: string;
          progress: ProgressStats;
      }
    | {
          type: "ADD_BREADCRUMB";
          breadcrumb: ExtensionBreadcrumb;
      }
    | {
          type: "CAPTURE_ERROR";
          error: SerializedError;
          context: ErrorContext;
          recentBreadcrumbs?: ExtensionBreadcrumb[];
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
