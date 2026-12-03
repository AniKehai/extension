import { storage } from "wxt/utils/storage";

export const checkActivityInterval = storage.defineItem(
    "local:check_activity_interval",
    {
        fallback: 5,
    },
);
