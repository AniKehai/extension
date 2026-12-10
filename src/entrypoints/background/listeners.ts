import { processLocalhostRedirect } from "@/domains/discord/auth";
import { flushWatchTime } from "@/domains/leaderboard";
import {
    clearAnimeState,
    getRawState,
    hasActiveSession,
} from "@/domains/playback";
import { MOBILE_REDIRECT_URI } from "@/shared/constants";
import { logger } from "@/shared/logger";
import {
    clearActivityTimeout,
    clearPresence,
    resetActivityTimeout,
} from "./state";

const handledAuthUrls = new Set<string>();

export function setupTabListeners(): void {
    browser.tabs.onRemoved.addListener((tabId) => {
        const rawState = getRawState();
        if (hasActiveSession() && rawState.tabId === tabId) {
            logger.log("[listeners] Tracked tab closed, clearing presence");
            clearActivityTimeout();
            clearAnimeState();
            clearPresence("tab_removed").catch((err) =>
                logger.error("[listeners] clearPresence failed:", err),
            );
        }
    });

    browser.tabs.onActivated.addListener(async (activeInfo) => {
        const rawState = getRawState();
        if (hasActiveSession()) {
            if (rawState.tabId !== activeInfo.tabId) {
                // Switched away from the tracked tab — flush watchtime and start the reset timeout
                logger.log(
                    "[listeners] Switched away from tracked tab, flushing watchtime",
                );
                void flushWatchTime("tab_hidden", false);
                resetActivityTimeout();
            } else {
                // Switched back to the tracked tab — clear any pending timeout
                // (it will be restarted by the next TIME_UPDATE from the active tab)
                logger.log(
                    "[listeners] Switched back to tracked tab, clearing timeout",
                );
                clearActivityTimeout();
            }
        }
    });

    browser.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
        const currentUrl = changeInfo.url ?? tab.url;
        if (!currentUrl?.startsWith(MOBILE_REDIRECT_URI)) {
            return;
        }

        if (handledAuthUrls.has(currentUrl)) {
            return;
        }
        handledAuthUrls.add(currentUrl);

        try {
            logger.log("[listeners] Intercepted mobile redirect callback");
            const result = await processLocalhostRedirect(currentUrl);
            if (result.success) {
                logger.log(
                    "[listeners] Mobile auth succeeded, connecting gateway",
                );
                const { gateway } = await import("./state");
                await gateway.connect();
            } else if (result.error) {
                logger.error("[listeners] Mobile auth failed:", result.error);
                await browser.storage.local.set({ auth_error: result.error });
            }
        } finally {
            handledAuthUrls.delete(currentUrl);
            await browser.tabs.remove(tabId).catch(() => {});
        }
    });
}
