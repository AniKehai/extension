import { refreshDiscordUserOnStartup } from "@/domains/discord";
import { initHeartbeat, onHeartbeatAlarm } from "@/domains/leaderboard";
import { sendAnalyticsPing } from "@/domains/telemetry";
import { logger } from "@/shared/logger";
import { checkActivityInterval, disabledSites } from "@/shared/storage";

import {
    ensureContentScriptsInjected,
    initLastSeenVersion,
    setupLifecycleListeners,
} from "./lifecycle";
import { setupTabListeners } from "./listeners";
import { setupMessageListener } from "./messages";
import { gateway, initGateway, setupCustomizationWatchers } from "./state";
import { setupExternalMessageListener } from "./websiteStatus";

export default defineBackground(() => {
    const local = browser.storage.local as typeof browser.storage.local & {
        setAccessLevel?: (options: {
            accessLevel: "TRUSTED_CONTEXTS";
        }) => Promise<void>;
    };
    void local
        .setAccessLevel?.({ accessLevel: "TRUSTED_CONTEXTS" })
        .catch(() => logger.error("Storage isolation unavailable"));
    const notifyPlayback = () => {
        const matches =
            browser.runtime
                .getManifest()
                .content_scripts?.flatMap((script) => script.matches ?? []) ??
            [];
        if (!matches.length) return;
        void browser.tabs
            .query({ url: matches })
            .then((tabs) => {
                for (const tab of tabs) {
                    if (tab.id !== undefined && !tab.discarded)
                        void browser.tabs
                            .sendMessage(tab.id, {
                                type: "PLAYBACK_SETTINGS_CHANGED",
                            })
                            .catch(() => {});
                }
            })
            .catch(() => logger.warn("Could not notify playback tabs"));
    };
    checkActivityInterval.watch(notifyPlayback);
    disabledSites.watch(notifyPlayback);
    // Set logger entrypoint
    logger.setEntrypoint("background");

    self.addEventListener("error", (event) => {
        const error =
            event.error ?? new Error(event.message ?? "Unknown error");
        logger.error("[background] Uncaught error:", error);
    });

    self.addEventListener("unhandledrejection", (event) => {
        const reason = event.reason ?? new Error("Unknown rejection");
        logger.error("[background] Unhandled rejection:", reason);
    });

    // Register alarm listeners
    browser.alarms.onAlarm.addListener((alarm) => {
        if (alarm.name === "leaderboard_heartbeat") {
            void onHeartbeatAlarm();
        }
    });

    // Set up lifecycle listeners (welcome/changelog on install/update)
    setupLifecycleListeners();

    // Set up tab listeners (tab removal/activation for presence management)
    setupTabListeners();

    // Set up message listener (content script messages, popup commands)
    setupMessageListener();

    // Set up external message listener (website integration bridge)
    setupExternalMessageListener();

    // Set up customization watchers for instant presence updates
    setupCustomizationWatchers();

    // Initialize Discord Gateway (sets up ready state callback and resets isGatewayReady)
    void initGateway().then(async () => {
        // Connect to Discord Gateway only if token exists
        const storage = await browser.storage.local.get("discord_token");
        if (
            typeof storage.discord_token === "string" &&
            storage.discord_token.length > 0
        ) {
            gateway.connect();
        }
    });

    // Initialize last seen version for update detection (async, non-blocking)
    initLastSeenVersion().catch((err) =>
        logger.error("[background] initLastSeenVersion failed:", err),
    );

    // Refresh Discord user on startup (async, non-blocking)
    refreshDiscordUserOnStartup().catch((error) => {
        logger.error("Background startup: Discord user refresh failed", error);
    });

    // Initialize leaderboard heartbeat (async, non-blocking)
    // No gateway dependency - watchtime tracking is independent of Discord connection
    initHeartbeat().catch((error) => {
        logger.error("[background] initHeartbeat failed:", error);
    });

    browser.runtime.onStartup.addListener(() => void sendAnalyticsPing());
    browser.runtime.onInstalled.addListener(() => {
        void browser.alarms.clear("telemetry_flush");
        void browser.storage.local.remove([
            "telemetry_event_queue",
            "telemetry_error_queue",
        ]);
        void sendAnalyticsPing();
    });

    // Ensure content scripts are injected on background startup (handles chrome://extensions reload, Off→On, browser restart)
    // Force reinjection so toggling Off → On (where storage.session retains runtime.id) still reinjects into open tabs
    void ensureContentScriptsInjected(true);

    // Also handle browser startup (onStartup fires when browser starts with extension enabled)
    browser.runtime.onStartup.addListener(() => {
        void ensureContentScriptsInjected(false);
    });
});
