import { logger } from "@/shared/logger";

export default defineContentScript({
    matches: ["https://anikehai.vercel.app/*", "http://localhost:3000/*"],
    allFrames: false,
    main() {
        logger.setEntrypoint("content-bridge");

        // Listen for messages from the website
        window.addEventListener("message", async (event) => {
            // Only accept messages from the same origin (the website itself)
            if (
                event.origin !== "https://anikehai.vercel.app" &&
                event.origin !== "http://localhost:3000"
            ) {
                return;
            }

            const message = event.data;
            if (
                !message ||
                typeof message !== "object" ||
                !("type" in message)
            ) {
                return;
            }

            // Handle request for extension status
            if (message.type === "GET_EXTENSION_STATUS") {
                try {
                    // Send message to background script to get status
                    const response = await browser.runtime.sendMessage({
                        type: "GET_STATUS",
                    });

                    // Post response back to website
                    window.postMessage(
                        {
                            type: "EXTENSION_STATUS_RESPONSE",
                            requestId: message.requestId,
                            ...response,
                        },
                        event.origin,
                    );
                } catch (err) {
                    logger.error(
                        "[content-bridge] Failed to get extension status:",
                        err,
                    );
                    window.postMessage(
                        {
                            type: "EXTENSION_STATUS_RESPONSE",
                            requestId: message.requestId,
                            error: "Failed to communicate with extension",
                        },
                        event.origin,
                    );
                }
            }
        });

        // Notify website that extension is present
        window.postMessage(
            {
                type: "EXTENSION_READY",
                version: browser.runtime.getManifest().version,
            },
            window.location.origin,
        );
    },
});
