import { storage } from "wxt/utils/storage";

export const showProgressBar = storage.defineItem<boolean>(
    "local:show_progress_bar",
    {
        fallback: true,
    },
);
