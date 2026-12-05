import { storage } from "wxt/utils/storage";

export const titleAsActivityName = storage.defineItem<boolean>(
    "local:title_as_activity_name",
    {
        fallback: false,
    },
);
