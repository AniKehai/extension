import { resolveCoverUrl } from "@/domains/anilist";
import { DiscordGateway } from "@/domains/discord";
import {
    clearAnimeState,
    commitBroadcast,
    evaluateDiscordUpdate,
    type getActivityPayload,
    getRawState,
    hasActiveSession,
    updateAnimeMetadata,
    updateProgressStats,
} from "@/domains/playback";
import { strategyByKey } from "@/domains/scraper";
import {
    CHECK_ACTIVITY_INTERVAL,
    RESET_ACTIVITY_TIMEOUT,
} from "@/shared/constants";
import { logger } from "@/shared/logger";
import {
    MAX_STATE_LENGTH,
    MAX_TITLE_LENGTH,
    sanitizeCoverUrl,
    sanitizeString,
} from "@/shared/sanitize";
import {
    activityEnabled,
    currentAnimeState,
    privacyEnabled,
    showActivityButtons,
    showEpisodeTitle,
    showProgressBar,
    showSiteName,
} from "@/shared/storage";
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
 * Sets up watchers for customization settings to instantly update presence
 */
export function setupCustomizationWatchers(): void {
    const _watchers = [
        activityEnabled.watch(() =>
            publishPresence("customization/activityEnabled"),
        ),
        showEpisodeTitle.watch(() =>
            publishPresence("customization/showEpisodeTitle"),
        ),
        showProgressBar.watch(() =>
            publishPresence("customization/showProgressBar"),
        ),
        showSiteName.watch(() => publishPresence("customization/showSiteName")),
        showActivityButtons.watch(() =>
            publishPresence("customization/showActivityButtons"),
        ),
        privacyEnabled.watch(() =>
            publishPresence("customization/privacyEnabled"),
        ),
    ];
}

/**
 * Builds the resolved Discord activity payload applying all customization settings
 * This is the single source of truth - what gets sent to Discord is exactly what gets stored in currentAnimeState
 */
async function buildResolvedPayload(
    rawState: ReturnType<typeof getRawState>,
): Promise<ReturnType<typeof getActivityPayload>> {
    if (!rawState.title) return null;

    const [
        privacyEnabledValue,
        showEpisodeTitleValue,
        showProgressBarValue,
        showSiteNameValue,
        showActivityButtonsValue,
    ] = await Promise.all([
        privacyEnabled.getValue(),
        showEpisodeTitle.getValue(),
        showProgressBar.getValue(),
        showSiteName.getValue(),
        showActivityButtons.getValue(),
    ]);

    const privacy = privacyEnabledValue === true;
    const showEpisode = showEpisodeTitleValue !== false;
    const showProgress = showProgressBarValue !== false;
    const showSite = showSiteNameValue !== false;
    const _showButtons = showActivityButtonsValue !== false;

    // Privacy mode: mask all identifying information
    if (privacy) {
        const resolved: ReturnType<typeof getActivityPayload> = {
            title: "Anime",
            episode: "Private Session",
            episodeName: undefined,
            coverUrl: "",
            isPaused: rawState.isPaused,
            currentMs: 0,
            durationMs: 0,
        };
        return resolved;
    }

    // Resolve cover URL with AniList fallback
    const resolvedCoverUrl = await resolveCoverUrl(
        rawState.coverUrl,
        rawState.title,
    );

    // Sanitize cover URL
    const sanitizedCoverUrl = sanitizeCoverUrl(resolvedCoverUrl);

    // Build episode string with optional episode name
    let episodeStr = rawState.episode ?? "";
    if (showEpisode && rawState.episodeName) {
        episodeStr = `${episodeStr}: ${rawState.episodeName}`;
    }

    // Add site name to episode/state if enabled
    if (showSite && rawState.siteKey) {
        const strategy = strategyByKey[rawState.siteKey];
        if (strategy?.displayName) {
            episodeStr = `${episodeStr} [${strategy.displayName}]`;
        }
    }

    // Truncate episode string to max length
    const sanitizedEpisode = sanitizeString(episodeStr, MAX_STATE_LENGTH);

    // Build resolved state
    const resolved: ReturnType<typeof getActivityPayload> = {
        title: sanitizeString(rawState.title ?? "", MAX_TITLE_LENGTH),
        episode: sanitizedEpisode,
        episodeName: showEpisode ? rawState.episodeName : undefined,
        coverUrl: sanitizedCoverUrl ?? "",
        isPaused: rawState.isPaused,
        currentMs: showProgress && !rawState.isPaused ? rawState.currentMs : 0,
        durationMs:
            showProgress && !rawState.isPaused ? rawState.durationMs : 0,
    };

    return resolved;
}

/**
 * Publishes the current presence to Discord with resolved payload
 * Updates currentAnimeState to exactly match what was sent to Discord
 */
export async function publishPresence(context: string): Promise<void> {
    if (!hasActiveSession()) {
        await clearPresence("no_active_session");
        return;
    }

    // Check if activity is enabled and gateway is connected
    const activityEnabledValue = await activityEnabled.getValue();
    if (!activityEnabledValue || !gateway.isConnected()) {
        await clearPresence("activity_disabled_or_disconnected");
        return;
    }

    const rawState = getRawState();
    const resolvedPayload = await buildResolvedPayload(rawState);
    if (!resolvedPayload) {
        await clearPresence("no_resolved_payload");
        return;
    }

    // Build activity buttons if enabled
    let buttons: Array<{ label: string; url: string }> | undefined;
    const showButtonsValue = await showActivityButtons.getValue();
    if (showButtonsValue !== false && rawState.pageUrl) {
        // Validate pageUrl is HTTPS
        let pageUrl: string;
        try {
            const url = new URL(rawState.pageUrl);
            if (url.protocol === "https:") {
                pageUrl = rawState.pageUrl;
            } else {
                pageUrl = "https://anikehai.vercel.app";
            }
        } catch {
            pageUrl = "https://anikehai.vercel.app";
        }

        buttons = [
            { label: "Watch on Site", url: pageUrl },
            { label: "AniKehai", url: "https://anikehai.vercel.app" },
        ];
    }

    // Send to Discord gateway
    try {
        await gateway.setActivity({
            type: resolvedPayload.isPaused ? "PAUSED" : "WATCHING",
            ...resolvedPayload,
            buttons,
        });
    } catch (err) {
        logger.error(`[${context}]`, err);
    }

    // Update currentAnimeState to exactly match what was sent to Discord
    await currentAnimeState.setValue(resolvedPayload);
}

/**
 * Clears presence from Discord and currentAnimeState
 */
export async function clearPresence(context: string): Promise<void> {
    if (gateway.isConnected()) {
        try {
            await gateway.setActivity({
                type: "STOPPED",
                title: "",
                episode: "",
                coverUrl: "",
                currentMs: 0,
                durationMs: 0,
                isPaused: true,
            });
        } catch (err) {
            logger.error(`[${context}]`, err);
        }
    }
    clearAnimeState();
    await currentAnimeState.setValue(null);
}

/**
 * Resets the activity timeout (clears presence after inactivity)
 */
export function resetActivityTimeout(): void {
    if (activityTimeout) clearTimeout(activityTimeout);
    activityTimeout = setTimeout(async () => {
        await clearPresence("timeout");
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
 * Handles INFO_UPDATE from content script (main frame)
 */
export async function handleInfoUpdate(
    message: Extract<RuntimeMessage, { type: "INFO_UPDATE" }>,
    sender: { tab?: { id?: number; active?: boolean } },
): Promise<void> {
    // Enforce active tab
    if (!sender.tab?.active || sender.tab?.id === undefined) {
        logger.log("[handleInfoUpdate] Ignoring update from inactive tab");
        return;
    }

    const activityEnabledValue = await activityEnabled.getValue();
    if (!activityEnabledValue) return;

    const { siteKey, metadata, pageUrl } = message;

    updateAnimeMetadata({
        title: metadata.title ?? null,
        episode: metadata.episode ?? null,
        episodeName: metadata.episodeName ?? undefined,
        coverUrl: metadata.coverUrl ?? null,
        siteKey,
        tabId: sender.tab.id,
        pageUrl,
    });

    resetActivityTimeout();

    const { shouldUpdate, newEstimatedStart } =
        evaluateDiscordUpdate("INFO_UPDATE");
    if (!shouldUpdate) return;

    commitBroadcast(newEstimatedStart);
    await publishPresence("setActivity/info_update");
}

/**
 * Handles TIME_UPDATE from content script (video frame or direct-video main frame)
 */
export async function handleTimeUpdate(
    message: Extract<RuntimeMessage, { type: "TIME_UPDATE" }>,
    sender: { tab?: { id?: number; active?: boolean } },
): Promise<void> {
    // Enforce active tab
    if (!sender.tab?.active || sender.tab?.id === undefined) {
        logger.log("[handleTimeUpdate] Ignoring update from inactive tab");
        return;
    }

    const activityEnabledValue = await activityEnabled.getValue();
    if (!activityEnabledValue) return;

    const { siteKey: _siteKey, progress } = message;

    // Verify this is from the same tab that owns the session
    const rawState = getRawState();
    if (rawState.tabId !== sender.tab.id) {
        logger.log("[handleTimeUpdate] Ignoring update from different tab");
        return;
    }

    updateProgressStats({
        currentMs: progress.currentMs ?? 0,
        durationMs: progress.durationMs ?? 0,
        isPaused: progress.isPaused ?? false,
    });

    resetActivityTimeout();

    const { shouldUpdate, newEstimatedStart } =
        evaluateDiscordUpdate("TIME_UPDATE");
    if (!shouldUpdate) return;

    commitBroadcast(newEstimatedStart);
    await publishPresence("setActivity/time_update");
}

/**
 * Handles STOPPED from content script
 */
export async function handleStopped(
    _message: Extract<RuntimeMessage, { type: "STOPPED" }>,
    sender: { tab?: { id?: number; active?: boolean } },
): Promise<void> {
    // Enforce active tab and matching tabId
    if (!sender.tab?.active || sender.tab?.id === undefined) {
        logger.log(
            "[handleStopped] Ignoring STOPPED from inactive/different tab",
        );
        return;
    }

    const rawState = getRawState();
    if (rawState.tabId !== sender.tab.id) {
        logger.log("[handleStopped] Ignoring STOPPED from different tab");
        return;
    }

    await clearPresence("stopped");
}
