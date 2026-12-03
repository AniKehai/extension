import { storage } from "wxt/utils/storage";

export const telemetryEnabled = storage.defineItem("local:telemetry_enabled", {
    fallback: true,
});
