import { storage } from "wxt/utils/storage";

export const activityEnabled = storage.defineItem("local:activity_enabled", {
    fallback: true,
});
