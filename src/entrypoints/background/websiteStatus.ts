import { logger } from "@/shared/logger";
import { activityEnabled } from "@/shared/storage";
import { getExtensionVersion } from "@/shared/version";
import { gateway } from "./state";
export function setupExternalMessageListener(): void {
    browser.runtime.onMessageExternal.addListener(
        (message: unknown, sender, sendResponse) => {
            const handleExternalMessage = async () => {
                const manifest = browser.runtime.getManifest();
                const allowed = manifest.externally_connectable?.matches?.some(
                    (match) => match === `${sender.origin}/*`,
                );
                if (!allowed) {
                    logger.warn(
                        "[external] Rejected message from unauthorized origin:",
                        sender.origin,
                    );
                    sendResponse({ error: "Unauthorized origin" });
                    return;
                }

                if (
                    typeof message === "object" &&
                    message !== null &&
                    "type" in message
                ) {
                    const msg = message as { type: string };

                    if (msg.type === "GET_EXTENSION_STATUS") {
                        const storage = await browser.storage.local.get([
                            "discord_token",
                        ]);
                        const activityEnabledValue =
                            await activityEnabled.getValue();
                        sendResponse({
                            installed: true,
                            version: getExtensionVersion(),
                            isAuthenticated:
                                typeof storage.discord_token === "string" &&
                                !!storage.discord_token,
                            isGatewayReady: gateway.isConnected(),
                            activityEnabled: activityEnabledValue,
                        });
                        return;
                    }
                }

                sendResponse({ error: "Unknown message type" });
            };

            handleExternalMessage().catch((err) => {
                logger.error(
                    "[external] Failed to handle external message:",
                    err,
                );
                sendResponse({ error: "Internal error" });
            });

            return true; // Indicates async response
        },
    );
}
