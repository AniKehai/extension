import { recoverWatchTime } from "@/leaderboard/sync";
import { logger } from "@/lib/logger";
import { activityEnabled, privacyEnabled } from "@/lib/storage";
import type { RuntimeMessage } from "@/lib/types";
import { CHECK_ACTIVITY_INTERVAL } from "@/lib/utils";
import { handleAccountMessage } from "./accountMessages";
import { reinjectContentScripts } from "./injection";
import {
    handleInfoUpdate,
    handleStopped,
    handleTimeUpdate,
} from "./playbackEvents";
import { authState, gateway, settingsReady, settingsState } from "./state";

export function setupMessageListener(): void {
    browser.runtime.onMessage.addListener(
        (message: RuntimeMessage, sender, sendResponse) => {
            if (
                !message ||
                sender.id !== browser.runtime.id ||
                typeof message.type !== "string"
            )
                return false;
            if (
                (message.type === "INFO_UPDATE" ||
                    message.type === "STOPPED") &&
                sender.frameId !== 0
            )
                return false;
            const fromUI = sender.url?.startsWith(browser.runtime.getURL("/"));
            if (
                !fromUI &&
                ![
                    "INFO_UPDATE",
                    "TIME_UPDATE",
                    "STOPPED",
                    "NETWORK_RESTORED",
                    "GET_PLAYBACK_SETTINGS",
                ].includes(message.type)
            )
                return false;
            const handleMessage = async () => {
                await settingsReady;
                if (message.type === "GET_PLAYBACK_SETTINGS") {
                    const settings = await browser.storage.local.get({
                        check_activity_interval: CHECK_ACTIVITY_INTERVAL,
                        disabled_sites: [],
                        activity_enabled: true,
                    });
                    sendResponse({
                        playbackSession: settings.activity_enabled
                            ? (authState.playbackSession ?? null)
                            : null,
                        interval: settings.check_activity_interval,
                        disabled: settings.disabled_sites,
                    });
                    return;
                }

                if (message.type === "INFO_UPDATE") {
                    handleInfoUpdate(message, sender);
                    return;
                }

                if (message.type === "TIME_UPDATE") {
                    await handleTimeUpdate(message, sender);
                    return;
                }

                if (message.type === "STOPPED") {
                    await handleStopped(message, sender);
                    sendResponse({ success: true });
                    return;
                }

                if (
                    message.type === "RECONNECT_DISCORD" ||
                    message.type === "NETWORK_RESTORED"
                ) {
                    if (!authState.isLoggingOut) {
                        if (message.type === "RECONNECT_DISCORD")
                            gateway.disconnect();
                        if (!gateway.isConnected())
                            void gateway
                                .connect()
                                .catch((error) =>
                                    logger.warn(
                                        "[gateway] reconnect failed",
                                        error,
                                    ),
                                );
                        if (message.type === "NETWORK_RESTORED")
                            await recoverWatchTime();
                    }
                    sendResponse({ success: true });
                    return;
                }

                if (
                    message.type === "SET_ACTIVITY_ENABLED" ||
                    message.type === "SET_PRIVACY_ENABLED"
                ) {
                    if (typeof message.enabled !== "boolean")
                        throw new Error("Invalid toggle value");
                    const preference =
                        message.type === "SET_ACTIVITY_ENABLED"
                            ? activityEnabled
                            : privacyEnabled;
                    await preference.setValue(message.enabled);
                    sendResponse({ success: true });
                    return;
                }

                if (
                    message.type === "SET_RESET_ACTIVITY_TIMEOUT" ||
                    message.type === "SET_CHECK_ACTIVITY_INTERVAL"
                ) {
                    const { value } = message;
                    if (
                        !Number.isSafeInteger(value) ||
                        value < 1 ||
                        value * 1000 > 2_147_483_647
                    )
                        throw new Error("Invalid timer interval");
                    if (message.type === "SET_RESET_ACTIVITY_TIMEOUT") {
                        await browser.storage.local.set({
                            reset_activity_timeout: value,
                        });
                        settingsState.resetActivityTimeout = value;
                    } else {
                        await browser.storage.local.set({
                            check_activity_interval: value,
                        });
                        settingsState.checkActivityInterval = value;
                    }
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "GET_PRESENCE_STATUS") {
                    sendResponse({ sent: gateway.hasSentActivity() });
                    return;
                }
                if (message.type === "GET_STATUS") {
                    const storage = await browser.storage.local.get([
                        "discord_token",
                        "auth_error",
                        "oauth_tab_id",
                    ]);
                    sendResponse({
                        hasToken:
                            typeof storage.discord_token === "string" &&
                            !!storage.discord_token,
                        isGatewayReady: gateway.isConnected(),
                        authError: storage.auth_error || null,
                        authTabId: storage.oauth_tab_id,
                    });
                    return;
                }

                if (message.type === "REINJECT_CONTENT_SCRIPTS") {
                    const refreshed = await reinjectContentScripts();
                    sendResponse({ success: true, refreshed });
                    return;
                }
                return handleAccountMessage(message, sendResponse);
            };

            const expectsResponse =
                message.type !== "INFO_UPDATE" &&
                message.type !== "TIME_UPDATE";

            void handleMessage().catch((error: unknown) => {
                logger.error("[messages] Failed to handle message:", error);
                if (expectsResponse) {
                    sendResponse({
                        success: false,
                        error: "AniKehai could not complete the request.",
                    });
                }
            });

            return expectsResponse;
        },
    );
}
