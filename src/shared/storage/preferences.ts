import { storage } from "wxt/utils/storage";

export const activityEnabled = storage.defineItem("local:activity_enabled", {
    fallback: true,
});

export const checkActivityInterval = storage.defineItem(
    "local:check_activity_interval",
    {
        fallback: 5,
    },
);

export const disabledSites = storage.defineItem("local:disabled_sites", {
    fallback: [] as string[],
});

export const privacyEnabled = storage.defineItem("local:privacy_enabled", {
    fallback: false,
});

export const resetActivityTimeout = storage.defineItem(
    "local:reset_activity_timeout",
    {
        fallback: 10,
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
