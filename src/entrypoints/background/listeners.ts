import { processLocalhostRedirect } from "@/domains/discord/auth";
import { onSessionEnd } from "@/domains/leaderboard";
import { getRawState, hasActiveSession } from "@/domains/playback";
import { MOBILE_REDIRECT_URI } from "@/shared/constants";
import { logger } from "@/shared/logger";
import { cancelPendingInfo } from "./playbackEvents";
import {
    activityTimeout,
    clearActivityTimeout,
    clearPresence,
    isTrackedTab,
    resetActivityTimeout,
    timedOutSession,
} from "./state";

const handledAuthUrls = new Set<string>();

export function setupTabListeners(): void {
    browser.tabs.onRemoved.addListener((tabId) => {
        cancelPendingInfo(tabId);
        if (isTrackedTab(tabId)) {
            logger.log("[listeners] Tracked tab closed, clearing presence");
            clearActivityTimeout();
            clearPresence("tab_removed").catch((err) =>
                logger.error("[listeners] clearPresence failed:", err),
            );
        }
    });

    browser.tabs.onActivated.addListener(async (activeInfo) => {
        const rawState = getRawState();
        if (
            rawState.windowId !== undefined &&
            activeInfo.windowId !== rawState.windowId
        )
            return;
        if (hasActiveSession()) {
            if (rawState.tabId !== activeInfo.tabId) {
                if (activityTimeout !== null) return;
                // Switched away from the tracked tab — flush watchtime and start the reset timeout
                logger.log(
                    "[listeners] Switched away from tracked tab, flushing watchtime",
                );
                void onSessionEnd("tab_hidden");
                resetActivityTimeout();
            } else {
                // The active tab keeps its presence even while paused.
                logger.log(
                    "[listeners] Switched back to tracked tab, clearing timeout",
                );
                clearActivityTimeout();
            }
        }
    });

    browser.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
        if (changeInfo.url) cancelPendingInfo(tabId);
        const currentUrl = changeInfo.url ?? tab.url;
        // A destination outside the scraper's origin has no script to send STOPPED.
        if (changeInfo.url && isTrackedTab(tabId)) {
            const previous = getRawState().pageUrl ?? timedOutSession?.pageUrl;
            if (
                previous &&
                new URL(previous).origin !== new URL(changeInfo.url).origin
            ) {
                await clearPresence("navigation");
            }
        }
        if (!currentUrl?.startsWith(MOBILE_REDIRECT_URI)) return;
        const callback = new URL(currentUrl);
        const expected = new URL(MOBILE_REDIRECT_URI);
        if (
            callback.origin !== expected.origin ||
            callback.pathname !== expected.pathname ||
            !callback.searchParams.has("state")
        )
            return;
        const { oauth_state } = await browser.storage.local.get("oauth_state");
        if (
            !oauth_state ||
            callback.searchParams.get("state") !== oauth_state
        ) {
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
