import { storage } from "wxt/utils/storage";

export const showSiteName = storage.defineItem<boolean>(
    "local:show_site_name",
    {
        fallback: true,
    },
);
