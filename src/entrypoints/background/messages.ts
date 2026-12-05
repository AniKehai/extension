import { fetchAniListCoverByTitle, fetchAnilistCover } from "@/domains/anilist";
import {
    clearCachedDiscordUser,
    fetchDiscordUser,
    getCachedDiscordUser,
    loginWithDiscord,
} from "@/domains/discord";
import {
    clearAnimeState,
    getRawState,
    hasActiveSession,
} from "@/domains/playback";
import { logger } from "@/shared/logger";
import {
    activityEnabled,
    currentAnimeState,
    privacyEnabled,
    telemetryEnabled,
} from "@/shared/storage";
import type { RuntimeMessage } from "@/shared/types";
import {
    captureBackgroundError,
    captureError,
    setSentryUser,
} from "@/utils/sentry";
import {
    activityTimeout,
    authState,
    clearPresence,
    gateway,
    publishPresence,
    reinjectContentScripts,
    settingsReady,
    settingsState,
} from "./state";

export function setupMessageListener(): void {
    browser.runtime.onMessage.addListener(
        (message: RuntimeMessage, _sender, sendResponse) => {
            const handleMessage = async () => {
                await settingsReady;

                if (message.type === "INFO_UPDATE") {
                    // INFO_UPDATE doesn't have sender.tab in our handler signature
                    // We need to handle it differently - will be handled via the original handler
                    // For now, just return to let the original handler process it
                    return;
                }

                if (message.type === "TIME_UPDATE") {
                    return;
                }

                if (message.type === "STOPPED") {
                    return;
                }

                if (message.type === "LOGIN_DISCORD") {
                    await browser.storage.local.remove("auth_error");

                    try {
                        const result = await loginWithDiscord();
                        if (result.status === "token") {
                            await gateway.connect();
                            const user = await getCachedDiscordUser();
                            if (user) {
                                setSentryUser({
                                    id: user.id,
                                    username: user.username,
                                });
                            }
                            sendResponse({ status: "token" });
                        } else {
                            sendResponse(result);
                        }
                    } catch (err) {
                        sendResponse({
                            status: "failed",
                            error: err instanceof Error ? err.message : "Error",
                        });
                    }
                    return;
                }

                if (message.type === "FETCH_DISCORD_USER") {
                    const user = await fetchDiscordUser();
                    sendResponse({ user });
                    return;
                }

                if (message.type === "LOGOUT_DISCORD") {
                    if (authState.isLoggingOut) return;

                    if (hasActiveSession()) {
                        try {
                            const rawState = getRawState();
                            await gateway.setActivity({
                                type: "STOPPED",
                                title: rawState.title ?? "",
                                episode: rawState.episode ?? "",
                                episodeName: rawState.episodeName,
                                coverUrl: rawState.coverUrl ?? "",
                                currentMs: rawState.currentMs,
                                durationMs: rawState.durationMs,
                                isPaused: rawState.isPaused,
                            });
                        } catch (err) {
                            logger.error("[setActivity/logout]", err);
                            captureError(err, {
                                entrypoint: "background",
                                action: "set_activity_logout",
                            });
                        }
                    }

                    if (activityTimeout) clearTimeout(activityTimeout);
                    clearAnimeState();
                    await currentAnimeState.setValue(null);

                    gateway.disconnect();

                    authState.isLoggingOut = true;
                    try {
                        await browser.storage.local.remove([
                            "discord_token",
                            "discord_refresh_token",
                            "discord_token_expires_at",
                        ]);
                        await clearCachedDiscordUser();
                        setSentryUser(null);
                    } finally {
                        authState.isLoggingOut = false;
                    }
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "SET_ACTIVITY_ENABLED") {
                    const enabled = !!message.enabled;
                    await activityEnabled.setValue(enabled);
                    if (!enabled) {
                        if (activityTimeout) clearTimeout(activityTimeout);
                        await clearPresence("activity_disabled");
                    } else {
                        if (hasActiveSession()) {
                            await publishPresence("activity_enabled");
                        }
                    }
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "SET_PRIVACY_ENABLED") {
                    const enabled = !!message.enabled;
                    await privacyEnabled.setValue(enabled);
                    await browser.storage.local.set({
                        privacy_enabled: enabled,
                    });

                    const activityEnabledValue =
                        await activityEnabled.getValue();
                    if (!activityEnabledValue) {
                        sendResponse({ success: true });
                        return;
                    }

                    if (hasActiveSession()) {
                        await publishPresence("setPrivacy/toggle");
                    }
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "SET_RESET_ACTIVITY_TIMEOUT") {
                    const value = Math.max(
                        1,
                        Math.floor(Number(message.value)),
                    );
                    settingsState.resetActivityTimeout = value;
                    await browser.storage.local.set({
                        reset_activity_timeout: value,
                    });
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "SET_CHECK_ACTIVITY_INTERVAL") {
                    const value = Math.max(
                        1,
                        Math.floor(Number(message.value)),
                    );
                    settingsState.checkActivityInterval = value;
                    await browser.storage.local.set({
                        check_activity_interval: value,
                    });
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "GET_STATUS") {
                    const storage = await browser.storage.local.get([
                        "discord_token",
                        "auth_error",
                    ]);
                    const activityEnabledValue =
                        await activityEnabled.getValue();
                    const privacyEnabledValue = await privacyEnabled.getValue();
                    sendResponse({
                        hasToken:
                            typeof storage.discord_token === "string" &&
                            !!storage.discord_token,
                        isGatewayReady: gateway.isConnected(),
                        activityEnabled: activityEnabledValue,
                        privacyEnabled: privacyEnabledValue,
                        authError: storage.auth_error || null,
                        currentAnime: hasActiveSession() ? getRawState() : null,
                        resetActivityTimeout:
                            settingsState.resetActivityTimeout,
                        checkActivityInterval:
                            settingsState.checkActivityInterval,
                    });
                    return;
                }

                if (message.type === "FETCH_ANILIST") {
                    const coverUrl = await fetchAnilistCover(message.anilistId);
                    sendResponse({ coverUrl });
                    return;
                }

                if (message.type === "FETCH_ANILIST_BY_TITLE") {
                    const coverUrl = await fetchAniListCoverByTitle(
                        message.title,
                    );
                    sendResponse({ coverUrl });
                    return;
                }

                if (message.type === "REINJECT_CONTENT_SCRIPTS") {
                    await reinjectContentScripts();
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "ADD_BREADCRUMB") {
                    const telemetryEnabledValue =
                        await telemetryEnabled.getValue();
                    if (telemetryEnabledValue) {
                        // Import dynamically to avoid circular dependency
                        const { addBreadcrumbToBackground } = await import(
                            "@/utils/sentry"
                        );
                        addBreadcrumbToBackground(message.breadcrumb);
                    }
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "CAPTURE_ERROR") {
                    const telemetryEnabledValue =
                        await telemetryEnabled.getValue();
                    if (telemetryEnabledValue) {
                        captureBackgroundError(
                            message.error,
                            message.context,
                            message.recentBreadcrumbs,
                        );
                    }
                    sendResponse({ success: true });
                    return;
                }
            };

            handleMessage();

            if (
                message.type === "LOGIN_DISCORD" ||
                message.type === "LOGOUT_DISCORD" ||
                message.type === "SET_ACTIVITY_ENABLED" ||
                message.type === "SET_PRIVACY_ENABLED" ||
                message.type === "SET_RESET_ACTIVITY_TIMEOUT" ||
                message.type === "SET_CHECK_ACTIVITY_INTERVAL" ||
                message.type === "GET_STATUS" ||
                message.type === "FETCH_ANILIST" ||
                message.type === "FETCH_ANILIST_BY_TITLE" ||
                message.type === "FETCH_DISCORD_USER" ||
                message.type === "REINJECT_CONTENT_SCRIPTS" ||
                message.type === "ADD_BREADCRUMB" ||
                message.type === "CAPTURE_ERROR"
            ) {
                return true;
            }
        },
    );
}
