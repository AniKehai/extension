import { fetchAniListCoverByTitle, fetchAnilistCover } from "@/domains/anilist";
import {
    clearCachedDiscordUser,
    fetchDiscordUser,
    loginWithDiscord,
} from "@/domains/discord";
import {
    clearAnimeState,
    getRawState,
    hasActiveSession,
} from "@/domains/playback";
import { apiClient } from "@/shared/api/client";
import { logger } from "@/shared/logger";
import {
    activityEnabled,
    currentAnimeState,
    privacyEnabled,
} from "@/shared/storage";
import { backendJwt } from "@/shared/storage/backendJwt";
import { userStats as userStatsStorage } from "@/shared/storage/leaderboard";
import { leaderboardOptIn } from "@/shared/storage/leaderboardOptIn";
import type { RuntimeMessage } from "@/shared/types";
import {
    activityTimeout,
    authState,
    clearActivityTimeout,
    clearPresence,
    gateway,
    handleInfoUpdate,
    handleStopped,
    handleTimeUpdate,
    publishPresence,
    reinjectContentScripts,
    settingsReady,
    settingsState,
} from "./state";

export function setupMessageListener(): void {
    browser.runtime.onMessage.addListener(
        (message: RuntimeMessage, sender, sendResponse) => {
            const handleMessage = async () => {
                await settingsReady;

                if (message.type === "INFO_UPDATE") {
                    await handleInfoUpdate(message, sender);
                    return;
                }

                if (message.type === "TIME_UPDATE") {
                    await handleTimeUpdate(message, sender);
                    return;
                }

                if (message.type === "STOPPED") {
                    await handleStopped(message, sender);
                    return;
                }

                if (message.type === "LOGIN_DISCORD") {
                    await browser.storage.local.remove("auth_error");

                    try {
                        const result = await loginWithDiscord();
                        if (result.status === "token") {
                            await gateway.connect();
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
                        await backendJwt.setValue(null);
                        await userStatsStorage.setValue(null);
                        apiClient.setToken(null);
                        await leaderboardOptIn.setValue(false);
                    } finally {
                        authState.isLoggingOut = false;
                    }
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "SET_ACTIVITY_ENABLED") {
                    const enabled = !!message.enabled;
                    if (!enabled) {
                        clearActivityTimeout();
                        await activityEnabled.setValue(enabled);
                        await clearPresence("activity_disabled");
                    } else {
                        await activityEnabled.setValue(enabled);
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
            };

            handleMessage().catch((err) => {
                logger.error("[messages] Failed to handle message:", err);
            });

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
                message.type === "REINJECT_CONTENT_SCRIPTS"
            ) {
                return true;
            }
        },
    );
}

export function setupExternalMessageListener(): void {
    browser.runtime.onMessageExternal.addListener(
        (message: unknown, sender, sendResponse) => {
            const handleExternalMessage = async () => {
                // Only accept messages from allowed origins
                const allowedOrigins = [
                    "https://anikehai.vercel.app",
                    "http://localhost:3000",
                ];

                if (
                    !sender.origin ||
                    !allowedOrigins.some((origin) =>
                        sender.origin?.startsWith(origin),
                    )
                ) {
                    logger.warn(
                        "[external] Rejected message from unauthorized origin:",
                        sender.origin,
                    );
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
                        const manifest = browser.runtime.getManifest();
                        sendResponse({
                            installed: true,
                            version: manifest.version,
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
