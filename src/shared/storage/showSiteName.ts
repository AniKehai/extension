import { storage } from "wxt/utils/storage";

/**
 * Show site name in Discord presence
 */
export const showSiteName = storage.defineItem<boolean>(
    "local:show_site_name",
    {
        fallback: true,
    },
);
