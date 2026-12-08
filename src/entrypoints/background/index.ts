import { refreshDiscordUserOnStartup } from "@/domains/discord";
import { initHeartbeat } from "@/domains/leaderboard";
import { initTelemetry } from "@/domains/telemetry";
import { logger } from "@/shared/logger";
import { installId } from "@/shared/storage";
import {
    ensureContentScriptsInjected,
    initLastSeenVersion,
    setupLifecycleListeners,
} from "./lifecycle";
import { setupTabListeners } from "./listeners";
import { setupMessageListener } from "./messages";
import { gateway, initGateway, setupCustomizationWatchers } from "./state";

export default defineBackground(() => {
    // Set logger entrypoint
    logger.setEntrypoint("background");

    self.addEventListener("error", (event) => {
        logger.error(
            "[background] Uncaught error:",
            event.error ?? new Error(event.message ?? "Unknown error"),
        );
    });

    self.addEventListener("unhandledrejection", (event) => {
        logger.error(
            "[background] Unhandled rejection:",
            event.reason ?? new Error("Unknown rejection"),
        );
    });

    // Set up lifecycle listeners (welcome/changelog on install/update)
    setupLifecycleListeners();

    // Set up tab listeners (tab removal/activation for presence management)
    setupTabListeners();

    // Set up message listener (content script messages, popup commands)
    setupMessageListener();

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
    initHeartbeat().catch((error) => {
        logger.error("[background] initHeartbeat failed:", error);
    });

    // Initialize telemetry (async, non-blocking) - ensure installId exists first
    (async () => {
        // Ensure installId is generated for telemetry
        const currentId = await installId.getValue();
        if (!currentId) {
            await installId.setValue(crypto.randomUUID());
        }
        await initTelemetry();
    })().catch((error) => {
        logger.error("[background] initTelemetry failed:", error);
    });

    // Ensure content scripts are injected on background startup (handles chrome://extensions reload, Off→On, browser restart)
    // Force reinjection so toggling Off → On (where storage.session retains runtime.id) still reinjects into open tabs
    void ensureContentScriptsInjected(true);

    // Also handle browser startup (onStartup fires when browser starts with extension enabled)
    browser.runtime.onStartup.addListener(() => {
        void ensureContentScriptsInjected(false);
    });
});
