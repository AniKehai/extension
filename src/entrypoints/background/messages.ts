import { fetchAniListCoverByTitle, fetchAnilistCover } from "@/domains/anilist";
import {
    clearCachedDiscordUser,
    fetchDiscordUser,
    getCachedDiscordUser,
    loginWithDiscord,
} from "@/domains/discord";
import {
    clearAnimeState,
    getActivityPayload,
    getRawState,
    hasActiveSession,
    holdsLease,
    type LeaseCandidate,
    removeCandidate,
    updateCandidate,
} from "@/domains/playback";
import { logger } from "@/shared/logger";
import { activityEnabled, privacyEnabled } from "@/shared/storage";
import type { RuntimeMessage, TabId } from "@/shared/types";
import { captureError, setSentryUser } from "@/utils/sentry";
import {
    activityTimeout,
    authState,
    gateway,
    handleInfoUpdate,
    publishPresence,
    reinjectContentScripts,
    settingsReady,
    settingsState,
    shouldUpdatePresence,
} from "./state";

export function setupMessageListener(): void {
    browser.runtime.onMessage.addListener(
        (message: RuntimeMessage, sender, sendResponse) => {
            const handleMessage = async () => {
                await settingsReady;

                const senderTabId = sender.tab?.id;

                // Handle heartbeat from content script for lease manager
                if (message.type === "HEARTBEAT") {
                    if (senderTabId) {
                        const candidate: LeaseCandidate = {
                            tabId: senderTabId as TabId,
                            siteKey: message.siteKey,
                            isPlaying: message.isPlaying ?? true,
                            isAudible: message.isAudible ?? true,
                            isFocusedWindow: message.isFocusedWindow ?? false,
                            isPip: message.isPip ?? false,
                            lastHeartbeatAt: Date.now(),
                            metadata: {
                                title: message.title ?? "",
                                episode: message.episode ?? "",
                                episodeName: message.episodeName,
                                coverUrl: message.coverUrl ?? "",
                            },
                            progress: {
                                currentMs: message.currentMs ?? 0,
                                durationMs: message.durationMs ?? 0,
                                isPaused: message.isPaused ?? false,
                            },
                        };
                        await updateCandidate(candidate);
                    }
                    sendResponse({ success: true });
                    return;
                }

                // Handle tab unregistration (tab closed/navigated away)
                if (message.type === "UNREGISTER_TAB") {
                    if (senderTabId) {
                        await removeCandidate(senderTabId as TabId);
                    }
                    sendResponse({ success: true });
                    return;
                }

                // For INFO_UPDATE/TIME_UPDATE, also update candidate (acts as heartbeat)
                // This ensures the candidate is registered even if HEARTBEAT hasn't arrived yet
                if (
                    message.type === "INFO_UPDATE" ||
                    message.type === "TIME_UPDATE"
                ) {
                    if (senderTabId) {
                        let isFocusedWindow = false;
                        let isPip = false;
                        let title = "";
                        let episode = "";
                        let episodeName: string | undefined;
                        let coverUrl = "";
                        let currentMs = 0;
                        let durationMs = 0;
                        let isPaused = false;
                        let isPlaying = true;
                        let isAudible = true;

                        if (message.type === "INFO_UPDATE") {
                            // INFO_UPDATE doesn't have isFocusedWindow/isPip - default to false
                            // These will be updated by subsequent HEARTBEAT messages
                            isFocusedWindow = false;
                            isPip = false;
                            title = message.title ?? "";
                            episode = message.episode ?? "";
                            episodeName = message.episodeName ?? undefined;
                            coverUrl = message.coverUrl ?? "";
                            // For INFO_UPDATE, we assume playing until we get TIME_UPDATE
                            isPlaying = true;
                            isAudible = true;
                            isPaused = false;
                        } else {
                            // TIME_UPDATE
                            currentMs = message.currentMs ?? 0;
                            durationMs = message.durationMs ?? 0;
                            isPaused = message.isPaused ?? false;
                            isPlaying = !isPaused;
                            isAudible = !isPaused && durationMs > 0;
                        }

                        const candidate: LeaseCandidate = {
                            tabId: senderTabId as TabId,
                            siteKey: message.siteKey ?? "",
                            isPlaying,
                            isAudible,
                            isFocusedWindow,
                            isPip,
                            lastHeartbeatAt: Date.now(),
                            metadata: {
                                title,
                                episode,
                                episodeName,
                                coverUrl,
                            },
                            progress: {
                                currentMs,
                                durationMs,
                                isPaused,
                            },
                        };
                        await updateCandidate(candidate);

                        // Now check if this tab holds the lease
                        const hasLease = await holdsLease(senderTabId as TabId);
                        if (!hasLease) {
                            // This tab doesn't hold the lease, ignore the update
                            sendResponse({ success: true, ignored: true });
                            return;
                        }
                    }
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
                        if (hasActiveSession()) {
                            const rawState = getRawState();
                            gateway
                                .setActivity({
                                    type: "STOPPED",
                                    title: rawState.title ?? "",
                                    episode: rawState.episode ?? "",
                                    episodeName: rawState.episodeName,
                                    coverUrl: rawState.coverUrl ?? "",
                                    currentMs: rawState.currentMs,
                                    durationMs: rawState.durationMs,
                                    isPaused: rawState.isPaused,
                                })
                                .catch((err) => {
                                    logger.error("[setActivity/toggle]", err);
                                    captureError(err, {
                                        entrypoint: "background",
                                        action: "set_activity_toggle",
                                    });
                                });
                        }
                        clearAnimeState();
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

                    publishPresence("setPrivacy/toggle");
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
                        currentAnime: hasActiveSession()
                            ? getActivityPayload()
                            : null,
                        resetActivityTimeout:
                            settingsState.resetActivityTimeout,
                        checkActivityInterval:
                            settingsState.checkActivityInterval,
                    });
                    return;
                }

                if (message.type === "STOPPED") {
                    if (hasActiveSession()) {
                        const rawState = getRawState();
                        gateway
                            .setActivity({
                                type: "STOPPED",
                                title: rawState.title ?? "",
                                episode: rawState.episode ?? "",
                                episodeName: rawState.episodeName,
                                coverUrl: rawState.coverUrl ?? "",
                                currentMs: rawState.currentMs,
                                durationMs: rawState.durationMs,
                                isPaused: rawState.isPaused,
                            })
                            .catch((err) => {
                                logger.error("[setActivity/stopped]", err);
                                captureError(err, {
                                    entrypoint: "background",
                                    action: "set_activity_stopped",
                                });
                            });
                    }
                    if (activityTimeout) clearTimeout(activityTimeout);
                    clearAnimeState();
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

                if (handleInfoUpdate(message)) {
                    await shouldUpdatePresence(message);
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
                message.type === "REINJECT_CONTENT_SCRIPTS"
            ) {
                return true;
            }
        },
    );
}
