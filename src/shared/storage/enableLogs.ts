import { storage } from "wxt/utils/storage";

export const enableLogs = storage.defineItem("local:enable_logs", {
    fallback: false,
});
