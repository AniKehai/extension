import { storage } from "wxt/utils/storage";

/**
 * Show activity buttons in Discord presence
 */
export const showActivityButtons = storage.defineItem<boolean>(
    "local:show_activity_buttons",
    {
        fallback: true,
    },
);
