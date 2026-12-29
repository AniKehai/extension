import { fetchDiscordUser } from "@/discord";
import {
    BACKEND_RETRY_ALARM,
    recoverBackendSession,
} from "@/discord/backendSession";
import { initHeartbeat, onHeartbeatAlarm } from "@/leaderboard/heartbeat";
import { logger } from "@/lib/logger";
import {
    activityEnabled,
    checkActivityInterval,
    disabledSites,
} from "@/lib/storage";
import { sendAnalyticsPing } from "@/telemetry";

import { setupLifecycleListeners } from "./lifecycle";
import { setupTabListeners } from "./listeners";
import { setupMessageListener } from "./messages";
import { resetPlaybackPolls } from "./playbackEvents";
import {
    gateway,
    initGateway,
    setupCustomizationWatchers,
    watchPlaybackSession,
} from "./state";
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
                .content_scripts?.find((script) =>
                    script.js?.includes("content-scripts/content.js"),
                )?.matches ?? [];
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
    const restartPlayback = () => {
        resetPlaybackPolls();
        notifyPlayback();
    };
    watchPlaybackSession(restartPlayback);
    activityEnabled.watch(restartPlayback);
    checkActivityInterval.watch(notifyPlayback);
    disabledSites.watch(notifyPlayback);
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

    browser.alarms.onAlarm.addListener((alarm) => {
        if (alarm.name === "leaderboard_heartbeat") {
            void onHeartbeatAlarm();
        } else if (alarm.name === BACKEND_RETRY_ALARM) {
            void recoverBackendSession();
        }
    });

    setupLifecycleListeners();
    setupTabListeners();
    setupMessageListener();
    setupExternalMessageListener();
    setupCustomizationWatchers();

    void initGateway()
        .then(async () => {
            const storage = await browser.storage.local.get("discord_token");
            if (
                typeof storage.discord_token === "string" &&
                storage.discord_token.length > 0
            ) {
                await Promise.all([
                    gateway.connect(),
                    fetchDiscordUser(true),
                    recoverBackendSession(),
                ]);
            }
        })
        .catch((error) =>
            logger.error("[startup] Discord connection failed", error),
        );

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
});
