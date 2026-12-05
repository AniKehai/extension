import { storage } from "wxt/utils/storage";

/**
 * Show progress bar (timestamps) in Discord presence
 */
export const showProgressBar = storage.defineItem<boolean>(
    "local:show_progress_bar",
    {
        fallback: true,
    },
);
