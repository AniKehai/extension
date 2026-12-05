import { refreshDiscordUserOnStartup } from "@/domains/discord";
import { logger } from "@/shared/logger";
import { captureError, initSentry } from "@/utils/sentry";
import { initLastSeenVersion, setupLifecycleListeners } from "./lifecycle";
import {
    registerCustomDomainScripts,
    setupCustomDomainListeners,
    setupTabListeners,
} from "./listeners";
import { setupMessageListener } from "./messages";
import { gateway, setupCustomizationWatchers } from "./state";

export default defineBackground(() => {
    initSentry("background");

    self.addEventListener("error", (event) => {
        captureError(
            event.error ?? new Error(event.message ?? "Unknown error"),
            {
                entrypoint: "background",
                action: "uncaught_error",
            },
        );
    });

    self.addEventListener("unhandledrejection", (event) => {
        captureError(event.reason, {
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

    // Set up custom domain listeners (permissions.onAdded, customDomains.watch)
    setupCustomDomainListeners();

    // Connect to Discord Gateway
    gateway.connect();

    // Initialize last seen version for update detection (async, non-blocking)
    initLastSeenVersion().catch((err) =>
        logger.error("[background] initLastSeenVersion failed:", err),
    );

    // Register custom domain content scripts on startup (async, non-blocking)
    registerCustomDomainScripts().catch((err) =>
        logger.error("[background] Custom domain registration failed:", err),
    );

    // Refresh Discord user on startup (async, non-blocking)
    refreshDiscordUserOnStartup().catch((error) => {
        logger.error("Background startup: Discord user refresh failed", error);
    });
});
