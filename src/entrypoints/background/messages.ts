import {
    clearCachedDiscordUser,
    fetchDiscordUser,
    loginWithDiscord,
} from "@/domains/discord";
import {
    clearPendingWatchTime,
    fetchUserStats,
    flushBeforeLogout,
    onHeartbeatAlarm,
    recoverWatchTime,
    updateLeaderboardOptIn,
} from "@/domains/leaderboard";
import { getRawState, hasActiveSession } from "@/domains/playback";
import { apiClient } from "@/shared/api/client";
import { logger } from "@/shared/logger";
import { activityEnabled, privacyEnabled } from "@/shared/storage";
import { backendJwt } from "@/shared/storage/backendJwt";
import { userStats as userStatsStorage } from "@/shared/storage/leaderboard";
import { leaderboardOptIn } from "@/shared/storage/preferences";
import type { RuntimeMessage } from "@/shared/types";
import { reinjectContentScripts } from "./injection";
import {
    handleInfoUpdate,
    handleStopped,
    handleTimeUpdate,
} from "./playbackEvents";
import {
    authState,
    clearPlaybackSession,
    gateway,
    settingsReady,
    settingsState,
} from "./state";

export function setupMessageListener(): void {
    browser.runtime.onMessage.addListener(
        (message: RuntimeMessage, sender, sendResponse) => {
            if (
                !message ||
                sender.id !== browser.runtime.id ||
                typeof message.type !== "string"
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
                if (message.type === "GET_PLAYBACK_SETTINGS") {
                    const settings = await browser.storage.local.get({
                        check_activity_interval: 5,
                        disabled_sites: [],
                    });
                    sendResponse({
                        interval: settings.check_activity_interval,
                        disabled: settings.disabled_sites,
                    });
                    return;
                }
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
                    if (authState.isLoggingOut) {
                        sendResponse({
                            success: false,
                            error: "Sign-out is already in progress.",
                        });
                        return;
                    }

                    authState.isLoggingOut = true;
                    try {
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

                        const cleared = clearPlaybackSession();
                        gateway.disconnect();
                        await cleared;
                        await flushBeforeLogout();
                        await browser.storage.local.remove([
                            "discord_token",
                            "watch_owner",
                            "oauth_verifier",
                            "oauth_state",
                            "oauth_expires_at",
                            "discord_refresh_token",
                            "discord_token_expires_at",
                        ]);
                        await clearCachedDiscordUser();
                        await backendJwt.setValue(null);
                        await userStatsStorage.setValue(null);
                        apiClient.setToken(null);
                        await leaderboardOptIn.setValue(false);
                        await clearPendingWatchTime();
                    } finally {
                        authState.isLoggingOut = false;
                    }
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "GET_USER_STATS") {
                    const stats = authState.isLoggingOut
                        ? null
                        : await fetchUserStats(
                              message.verifyMembership === true,
                          );
                    sendResponse({ success: true, stats });
                    return;
                }

                if (message.type === "SET_LEADERBOARD_OPT_IN") {
                    if (
                        authState.isLoggingOut ||
                        typeof message.enabled !== "boolean"
                    ) {
                        sendResponse({
                            success: false,
                            error: "Cannot update leaderboard participation.",
                        });
                        return;
                    }
                    await updateLeaderboardOptIn(message.enabled);
                    // A paused balance may have reached its deadline while
                    // awaiting a decision. Restore the alarm after resuming.
                    if (message.enabled) void onHeartbeatAlarm();
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "SET_ACTIVITY_ENABLED") {
                    const enabled = !!message.enabled;
                    await activityEnabled.setValue(enabled);
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "SET_PRIVACY_ENABLED") {
                    const enabled = !!message.enabled;
                    await privacyEnabled.setValue(enabled);

                    // The storage watcher publishes the change once.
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

                if (message.type === "GET_PRESENCE_STATUS") {
                    sendResponse({ sent: gateway.hasSentActivity() });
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

                if (message.type === "REINJECT_CONTENT_SCRIPTS") {
                    const refreshed = await reinjectContentScripts();
                    sendResponse({ success: true, refreshed });
                    return;
                }
            };

            const expectsResponse =
                message.type !== "INFO_UPDATE" &&
                message.type !== "TIME_UPDATE" &&
                message.type !== "STOPPED";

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
