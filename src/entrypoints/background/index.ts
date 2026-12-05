import { refreshDiscordUserOnStartup } from "@/domains/discord";
import { registerBackgroundErrorSink } from "@/shared/errors";
import { logger } from "@/shared/logger";
import { captureBackgroundError, initSentry } from "@/utils/sentry";
import {
    ensureContentScriptsInjected,
    initLastSeenVersion,
    setupLifecycleListeners,
} from "./lifecycle";
import { setupTabListeners } from "./listeners";
import { setupMessageListener } from "./messages";
import { gateway, setupCustomizationWatchers } from "./state";

export default defineBackground(() => {
    // Set logger entrypoint for breadcrumb tagging
    logger.setEntrypoint("background");

    // Initialize Sentry (background-only)
    initSentry().then(() => {
        // Register background error sink after Sentry is initialized
        registerBackgroundErrorSink(captureBackgroundError);
    });

    self.addEventListener("error", (event) => {
        captureBackgroundError(
            event.error ?? new Error(event.message ?? "Unknown error"),
            {
                entrypoint: "background",
                action: "uncaught_error",
            },
        );
    });

    self.addEventListener("unhandledrejection", (event) => {
        captureBackgroundError(event.reason, {
            entrypoint: "background",
            action: "unhandled_rejection",
        });
    });

    // Set up lifecycle listeners (welcome/changelog on install/update)
    setupLifecycleListeners();

    // Set up tab listeners (tab removal/activation for presence management)
    setupTabListeners();

    // Set up message listener (content script messages, popup commands)
    setupMessageListener();

    // Set up customization watchers for instant presence updates
    setupCustomizationWatchers();

    // Connect to Discord Gateway
    gateway.connect();

    // Initialize last seen version for update detection (async, non-blocking)
    initLastSeenVersion().catch((err) =>
        logger.error("[background] initLastSeenVersion failed:", err),
    );

    // Refresh Discord user on startup (async, non-blocking)
    refreshDiscordUserOnStartup().catch((error) => {
        logger.error("Background startup: Discord user refresh failed", error);
    });

    // Ensure content scripts are injected on background startup (handles chrome://extensions reload, Off→On, browser restart)
    // Force reinjection so toggling Off → On (where storage.session retains runtime.id) still reinjects into open tabs
    void ensureContentScriptsInjected(true);

    // Also handle browser startup (onStartup fires when browser starts with extension enabled)
    browser.runtime.onStartup.addListener(() => {
        void ensureContentScriptsInjected(false);
    });
});
