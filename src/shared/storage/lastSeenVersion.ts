import { storage } from "wxt/utils/storage";

export const lastSeenVersion = storage.defineItem("local:last_seen_version", {
    fallback: null as string | null,
});
