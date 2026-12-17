import { storage } from "wxt/utils/storage";

export const contentScriptsInjected = storage.defineItem<string | null>(
    "session:content_scripts_injected",
    {
        fallback: null,
    },
);
