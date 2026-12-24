import { setupTabAuth } from "@/domains/discord/tabAuth";
import { onSessionEnd } from "@/domains/leaderboard";
import { getRawState, hasActiveSession } from "@/domains/playback";
import { logger } from "@/shared/logger";
import { cancelPendingInfo } from "./playbackEvents";
import {
    activityTimeout,
    clearActivityTimeout,
    clearPresence,
    gateway,
    isTrackedTab,
    resetActivityTimeout,
    timedOutSession,
} from "./state";

export function setupTabListeners(): void {
    setupTabAuth(() => gateway.connect());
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

    browser.tabs.onUpdated.addListener(async (tabId, changeInfo) => {
        if (changeInfo.url) cancelPendingInfo(tabId);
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
    });
}
