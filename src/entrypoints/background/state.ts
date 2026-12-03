import { resolveCoverUrl } from "@/domains/anilist";
import { DiscordGateway } from "@/domains/discord";
import {
    clearAnimeState,
    commitBroadcast,
    evaluateDiscordUpdate,
    getActivityPayload,
    getRawState,
    hasActiveSession,
    updateAnimeMetadata,
    updateProgressStats,
} from "@/domains/playback";
import {
    CHECK_ACTIVITY_INTERVAL,
    RESET_ACTIVITY_TIMEOUT,
} from "@/shared/constants";
import { logger } from "@/shared/logger";
import type { RuntimeMessage } from "@/shared/types";

export const gateway = new DiscordGateway();

export let activityTimeout: ReturnType<typeof setTimeout> | null = null;

export const authState = {
    isLoggingOut: false,
};

export const settingsState = {
    resetActivityTimeout: RESET_ACTIVITY_TIMEOUT,
    checkActivityInterval: CHECK_ACTIVITY_INTERVAL,
};

export const settingsReady = browser.storage.local
    .get([
        "activity_enabled",
        "privacy_enabled",
        "reset_activity_timeout",
        "check_activity_interval",
    ])
    .then((storage) => {
        if (typeof storage.activity_enabled === "boolean") {
            // The playback domain reads directly from storage via its own items
            // This is just for backward compat with settingsState
        }
        if (typeof storage.privacy_enabled === "boolean") {
        }
        if (typeof storage.reset_activity_timeout === "number") {
            settingsState.resetActivityTimeout = storage.reset_activity_timeout;
        }
        if (typeof storage.check_activity_interval === "number") {
            settingsState.checkActivityInterval =
                storage.check_activity_interval;
        }
    });

/**
 * Publishes the current presence to Discord
 */
export function publishPresence(context: string): void {
    if (!hasActiveSession()) return;

    const payload = getActivityPayload();
    if (!payload) return;

    const type = payload.isPaused ? ("PAUSED" as const) : ("WATCHING" as const);

    // Note: privacyEnabled is read from storage in the gateway now
    // For now we'll use the storage value directly
    browser.storage.local.get("privacy_enabled").then((storage) => {
        const privacyEnabled = storage.privacy_enabled === true;

        if (privacyEnabled) {
            gateway
                .setActivity({
                    type,
                    title: "Anime",
                    episode: "Private Session",
                    coverUrl: "",
                    currentMs: 0,
                    durationMs: 0,
                    isPaused: payload.isPaused,
                })
                .catch((err) => logger.error(`[${context}]`, err));
        } else {
            gateway
                .setActivity({
                    type,
                    title: payload.title,
                    episode: payload.episode,
                    episodeName: payload.episodeName,
                    coverUrl: payload.coverUrl,
                    currentMs: payload.currentMs,
                    durationMs: payload.durationMs,
                    isPaused: payload.isPaused,
                })
                .catch((err) => logger.error(`[${context}]`, err));
        }
    });
}

/**
 * Resets the activity timeout (clears presence after inactivity)
 */
export function resetActivityTimeout(): void {
    if (activityTimeout) clearTimeout(activityTimeout);
    activityTimeout = setTimeout(() => {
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
                .catch((err) => logger.error("[setActivity/timeout]", err));
        }
        clearAnimeState();
    }, settingsState.resetActivityTimeout * 1000);
}

/**
 * Re-injects content scripts into all matching tabs
 * Used when custom domains are added/removed
 */
export async function reinjectContentScripts(): Promise<void> {
    const { content_scripts: contentScripts = [] } =
        browser.runtime.getManifest();

    for (const cs of contentScripts) {
        if (!cs.js?.length || !cs.matches?.length) continue;

        const tabs = await browser.tabs.query({ url: cs.matches });
        for (const tab of tabs) {
            if (tab.id === undefined) continue;

            browser.scripting
                .executeScript({
                    target: {
                        tabId: tab.id,
                        allFrames: cs.all_frames ?? false,
                    },
                    files: cs.js as never,
                })
                .catch((err) => logger.warn("[reinject]", tab.url, err));
        }
    }
}

/**
 * Handles INFO_UPDATE and TIME_UPDATE messages from content scripts
 * Updates playback state and evaluates if Discord presence should be updated
 */
export function handleInfoUpdate(message: RuntimeMessage): boolean {
    if (message.type === "INFO_UPDATE") {
        // Update metadata in playback domain
        updateAnimeMetadata({
            title: message.title,
            episode: message.episode,
            episodeName: message.episodeName ?? undefined,
            coverUrl: message.coverUrl ?? "",
            siteKey: message.siteKey,
            tabId: message.tabId,
        });

        // Use site cover if available, otherwise trigger AniList fallback
        const siteCoverUrl = message.coverUrl ?? "";
        if (!siteCoverUrl && message.title) {
            // Trigger async AniList fallback
            resolveCoverUrl("", message.title).then((fallbackCover) => {
                const currentState = getRawState();
                if (fallbackCover && currentState.title === message.title) {
                    updateAnimeMetadata({ coverUrl: fallbackCover });
                    // Re-evaluate presence with new cover
                    publishPresence("cover-fallback");
                }
            });
        }
    } else if (message.type === "TIME_UPDATE") {
        updateProgressStats({
            currentMs: message.currentMs,
            durationMs: message.durationMs,
            isPaused: message.isPaused,
        });
    } else {
        return false;
    }
    return true;
}

/**
 * Evaluates if Discord presence should be updated and publishes if needed
 */
export async function shouldUpdatePresence(
    message: RuntimeMessage,
): Promise<boolean> {
    if (message.type !== "INFO_UPDATE" && message.type !== "TIME_UPDATE") {
        return false;
    }

    // Check activityEnabled from storage
    const storage = await browser.storage.local.get("activity_enabled");
    const activityEnabled = storage.activity_enabled === true;
    if (!activityEnabled) return false;

    resetActivityTimeout();

    const { shouldUpdate, newEstimatedStart } = evaluateDiscordUpdate(
        message.type,
    );
    if (!shouldUpdate) return false;

    commitBroadcast(newEstimatedStart);
    publishPresence("setActivity/update");
    return true;
}
