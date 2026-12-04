import { refreshDiscordUserOnStartup } from "@/domains/discord";
import { logger } from "@/shared/logger";
import { captureError, initSentry } from "@/utils/sentry";
import { initLastSeenVersion, setupLifecycleListeners } from "./lifecycle";
import { setupStorageListener, setupTabListener } from "./listeners";
import { setupMessageListener } from "./messages";
import { gateway } from "./state";

export default defineBackground(async () => {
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

    // Initialize last seen version for update detection
    await initLastSeenVersion();

    // Connect to Discord Gateway
    gateway.connect();

    // Set up lifecycle listeners (welcome/changelog on install/update)
    setupLifecycleListeners();

    // Set up tab listener (mobile OAuth redirect handling)
    setupTabListener();

    // Set up storage listener (token expiry handling)
    setupStorageListener();

    // Set up message listener (content script messages, popup commands)
    setupMessageListener();

    // Refresh Discord user on startup
    refreshDiscordUserOnStartup().catch((error) => {
        logger.error("Background startup: Discord user refresh failed", error);
    });
});
