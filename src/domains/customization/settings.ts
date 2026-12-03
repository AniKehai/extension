import { storage } from "wxt/utils/storage";

/**
 * Show episode title in Discord presence
 */
export const showEpisodeTitle = storage.defineItem<boolean>(
    "local:show_episode_title",
    {
        fallback: true,
    },
);

/**
 * Show progress bar (timestamps) in Discord presence
 */
export const showProgressBar = storage.defineItem<boolean>(
    "local:show_progress_bar",
    {
        fallback: true,
    },
);

/**
 * Show site name in Discord presence
 */
export const showSiteName = storage.defineItem<boolean>(
    "local:show_site_name",
    {
        fallback: true,
    },
);

/**
 * Show activity buttons in Discord presence
 */
export const showActivityButtons = storage.defineItem<boolean>(
    "local:show_activity_buttons",
    {
        fallback: true,
    },
);

/**
 * List of disabled site keys (user doesn't want presence on these sites)
 */
export const disabledSites = storage.defineItem<string[]>(
    "local:disabled_sites",
    {
        fallback: [],
    },
);

/**
 * Custom domain to site strategy mappings
 * Key: custom domain hostname (e.g., "myanime.example.com")
 * Value: site key from strategies (e.g., "hianime")
 */
export const customDomains = storage.defineItem<Record<string, string>>(
    "local:custom_domains",
    {
        fallback: {},
    },
);
