import {
    clearAnimeState,
    getRawState,
    hasActiveSession,
} from "@/domains/playback";
import { strategyByKey } from "@/domains/scraper";
import { logger } from "@/shared/logger";
import { customDomains } from "@/shared/storage";
import { activityTimeout, clearPresence, resetActivityTimeout } from "./state";

/**
 * Sets up tab listeners for handling tab removal and activation
 */
export function setupTabListeners(): void {
    // Handle tab removal - if the tracked tab is closed, clear presence immediately
    browser.tabs.onRemoved.addListener((tabId) => {
        const rawState = getRawState();
        if (hasActiveSession() && rawState.tabId === tabId) {
            logger.log("[listeners] Tracked tab closed, clearing presence");
            if (activityTimeout) clearTimeout(activityTimeout);
            clearAnimeState();
            // We need to clear presence asynchronously, but onRemoved doesn't support async
            // The presence will be cleared when the timeout fires or next update
            clearPresence("tab_removed").catch((err) =>
                logger.error("[listeners] clearPresence failed:", err),
            );
        }
    });

    // Handle tab activation - when switching away from the tracked tab,
    // start the activity timeout so presence clears cleanly after the configured timeout
    browser.tabs.onActivated.addListener(async (activeInfo) => {
        const rawState = getRawState();
        if (hasActiveSession() && rawState.tabId !== activeInfo.tabId) {
            logger.log(
                "[listeners] Switched away from tracked tab, starting timeout",
            );
            resetActivityTimeout();
        }
    });
}

/**
 * Registers custom domain content scripts dynamically
 */
export async function registerCustomDomainScripts(): Promise<void> {
    const domains = await customDomains.getValue();
    if (!domains || Object.keys(domains).length === 0) return;

    const { content_scripts: contentScripts = [] } =
        browser.runtime.getManifest();

    for (const cs of contentScripts) {
        if (!cs.js?.length || !cs.matches?.length) continue;

        for (const [domain, siteKey] of Object.entries(domains)) {
            if (!strategyByKey[siteKey]) continue;

            const tabs = await browser.tabs.query({ url: `*://${domain}/*` });
            for (const tab of tabs) {
                if (tab.id === undefined) continue;

                browser.scripting
                    .executeScript({
                        target: {
                            tabId: tab.id,
                            allFrames: cs.all_frames ?? false,
                        },
                        files: cs.js as never,
                    })
                    .catch((err) =>
                        logger.warn("[customDomain]", tab.url, err),
                    );
            }
        }
    }
}
