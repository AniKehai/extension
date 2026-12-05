import { storage } from "wxt/utils/storage";

export const showActivityButtons = storage.defineItem<boolean>(
    "local:show_activity_buttons",
    {
        fallback: true,
    },
);
