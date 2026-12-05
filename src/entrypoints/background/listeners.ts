import { syncCustomDomainScripts } from "@/domains/customization";
import {
    clearAnimeState,
    getRawState,
    hasActiveSession,
} from "@/domains/playback";
import { logger } from "@/shared/logger";
import { customDomains } from "@/shared/storage";
import { activityTimeout, clearPresence, resetActivityTimeout } from "./state";

export function setupTabListeners(): void {
    browser.tabs.onRemoved.addListener((tabId) => {
        const rawState = getRawState();
        if (hasActiveSession() && rawState.tabId === tabId) {
            logger.log("[listeners] Tracked tab closed, clearing presence");
            if (activityTimeout) clearTimeout(activityTimeout);
            clearAnimeState();
            clearPresence("tab_removed").catch((err) =>
                logger.error("[listeners] clearPresence failed:", err),
            );
        }
    });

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

export async function registerCustomDomainScripts(): Promise<void> {
    const domains = await customDomains.getValue();
    if (!domains || Object.keys(domains).length === 0) return;
    await syncCustomDomainScripts(domains);
}
