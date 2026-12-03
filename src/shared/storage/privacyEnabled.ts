import { storage } from "wxt/utils/storage";

export const privacyEnabled = storage.defineItem("local:privacy_enabled", {
    fallback: false,
});
