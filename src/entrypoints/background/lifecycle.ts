import { logger } from "@/shared/logger";
import { getExtensionVersion } from "@/shared/version";
import { reinjectContentScripts } from "./injection";

export function setupLifecycleListeners(): void {
    // Re-enabling the extension can leave open tabs with invalidated scripts.
    void reinjectContentScripts().catch((error) =>
        logger.warn("[startup] Reinjection failed", error),
    );
    browser.runtime.onInstalled.addListener(async (details) => {
        if (details.reason !== "install" && details.reason !== "update") return;
        const version = getExtensionVersion();
        const installed = details.reason === "install";
        if (!installed) {
            const { last_seen_version } =
                await browser.storage.local.get("last_seen_version");
            if ((last_seen_version ?? details.previousVersion) === version)
                return;
        }
        await browser.tabs.create({
            url: browser.runtime.getURL(
                installed ? "/welcome.html" : "/changelog.html",
            ),
        });
        await browser.storage.local.set({ last_seen_version: version });
    });
}
