import { storage } from "wxt/utils/storage";
import type {
    ChangelogEntry,
    LeaderboardEntry,
    LeaderboardPeriod,
    TierProgress,
    UserStatsResponse,
} from "./api";
import type { AnimeState, ConfirmedWatchTime } from "./types";
import { CHECK_ACTIVITY_INTERVAL, RESET_ACTIVITY_TIMEOUT } from "./utils";

export const backendJwt = storage.defineItem<string | null>(
    "local:backend_jwt",
    {
        fallback: null,
    },
);

export const changelogs = storage.defineItem<ChangelogEntry[]>(
    "local:changelogs",
    {
        fallback: [],
    },
);

export const currentAnimeState = storage.defineItem<AnimeState | null>(
    "session:current_anime",
    {
        fallback: null,
    },
);

export const installId = storage.defineItem<string>("local:install_id", {
    fallback: "",
});

export const isGatewayReady = storage.defineItem<boolean>(
    "session:is_gateway_ready",
    {
        fallback: false,
    },
);

export interface LeaderboardStorageData {
    period: LeaderboardPeriod;
    limit?: number;
    periodKey?: string;
    entries: LeaderboardEntry[];
    fetchedAt: number;
}

export const leaderboard = storage.defineItem<LeaderboardStorageData | null>(
    "local:leaderboard",
    {
        fallback: null,
    },
);

export interface UserStatsStorageData extends UserStatsResponse {
    fetchedAt: number;
}

export const userStats = storage.defineItem<UserStatsStorageData | null>(
    "local:user_stats",
    {
        fallback: null,
    },
);

export const activityEnabled = storage.defineItem("local:activity_enabled", {
    fallback: true,
});

export const checkActivityInterval = storage.defineItem(
    "local:check_activity_interval",
    {
        fallback: CHECK_ACTIVITY_INTERVAL,
    },
);

export const favoriteSites = storage.defineItem("local:favorite_sites", {
    fallback: [] as string[],
});

export const disabledSites = storage.defineItem("local:disabled_sites", {
    fallback: [] as string[],
});

export const privacyEnabled = storage.defineItem("local:privacy_enabled", {
    fallback: false,
});

export const resetActivityTimeout = storage.defineItem(
    "local:reset_activity_timeout",
    {
        fallback: RESET_ACTIVITY_TIMEOUT,
    },
);

export const showEpisodeTitle = storage.defineItem<boolean>(
    "local:show_episode_title",
    {
        fallback: true,
    },
);

export const showProgressBar = storage.defineItem<boolean>(
    "local:show_progress_bar",
    {
        fallback: true,
    },
);

export const titleAsActivityName = storage.defineItem<boolean>(
    "local:title_as_activity_name",
    {
        fallback: true,
    },
);

export const telemetryEnabled = storage.defineItem("local:telemetry_enabled", {
    fallback: import.meta.env.BROWSER !== "firefox",
});

export const leaderboardOptIn = storage.defineItem("local:leaderboard_opt_in", {
    fallback: false,
});

export const reduceMotion = storage.defineItem("local:reduce_motion", {
    fallback: false,
});

export interface WatchTimeAccumulatorData {
    owner?: string;
    optOutPending?: boolean;
    streamId?: string;
    sequence?: number;
    sendingSeconds?: number;
    sendingBase?: ConfirmedWatchTime;
    failures?: number;
    offlinePending?: boolean;
    serverRetryAt?: number;
    recoveryAfter?: number;
    confirmed?: ConfirmedWatchTime;
    tierProgress?: TierProgress;
    retryAfter?: number;
    nextSyncAt?: number;
    pendingMs: number;
    siteKey: string | null;
    lastVideoMs: number | null;
    lastTickAt: number | null;
    wasPaused: boolean;
    lastSyncAt?: number;
    batches?: { siteKey: string; pendingMs: number }[];
}

export const watchTimeAccumulator =
    storage.defineItem<WatchTimeAccumulatorData>(
        "local:watchtime_accumulator",
        {
            fallback: {
                pendingMs: 0,
                siteKey: null,
                lastVideoMs: null,
                lastTickAt: null,
                wasPaused: false,
            },
        },
    );
