import { logger } from "@/shared/logger";

let lastSeenVersion: string | null = null;

export async function initLastSeenVersion(): Promise<void> {
    const storage = await browser.storage.local.get("last_seen_version");
    const version = storage.last_seen_version;
    lastSeenVersion = typeof version === "string" ? version : null;
}

export function setupLifecycleListeners(): void {
    browser.runtime.onInstalled.addListener(async (details) => {
        const currentVersion = browser.runtime.getManifest().version;

        if (details.reason === "install") {
            logger.log("[Lifecycle] Extension installed, opening welcome page");
            await browser.tabs.create({
                url: browser.runtime.getURL("/popup.html"),
            });
            await browser.storage.local.set({
                last_seen_version: currentVersion,
            });
        } else if (details.reason === "update") {
            const previousVersion = lastSeenVersion ?? details.previousVersion;
            if (previousVersion !== currentVersion) {
                logger.log(
                    `[Lifecycle] Extension updated from ${previousVersion} to ${currentVersion}, opening changelog`,
                );
                await browser.tabs.create({
                    url: browser.runtime.getURL("/popup.html"),
                });
                await browser.storage.local.set({
                    last_seen_version: currentVersion,
                });
            }
        }
    });
}
