import { storage } from "wxt/utils/storage";

export const resetActivityTimeout = storage.defineItem(
    "local:reset_activity_timeout",
    {
        fallback: 10,
    },
);
