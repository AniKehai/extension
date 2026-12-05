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
