import { resolveCoverUrl } from "@/domains/anilist";
import { DiscordGateway } from "@/domains/discord";
import {
    flushWatchTime,
    onSessionEnd,
    onSessionStart,
    recordPlaybackTick,
} from "@/domains/leaderboard";
import {
    clearAnimeState,
    commitBroadcast,
    evaluateDiscordUpdate,
    getRawState,
    hasActiveSession,
    updateAnimeMetadata,
    updateProgressStats,
} from "@/domains/playback";
import { strategyByKey } from "@/domains/scraper";
import {
    recordSiteUsage,
    sendAnalyticsPing,
} from "@/domains/telemetry/batcher";
import {
    CHECK_ACTIVITY_INTERVAL,
    RESET_ACTIVITY_TIMEOUT,
} from "@/shared/constants";
import { logger } from "@/shared/logger";
import {
    MAX_EPISODE_LENGTH,
    MAX_EPISODE_NAME_LENGTH,
    MAX_TITLE_LENGTH,
    sanitizeCoverUrl,
    sanitizeString,
} from "@/shared/sanitize";
import {
    activityEnabled,
    currentAnimeState,
    disabledSites,
    isGatewayReady,
    privacyEnabled,
    showEpisodeTitle,
    showProgressBar,
    titleAsActivityName,
} from "@/shared/storage";
import type { AnimeState, RuntimeMessage } from "@/shared/types";

export const gateway = new DiscordGateway();

let publishPresenceQueue: Promise<void> = Promise.resolve();

export let activityTimeout: ReturnType<typeof setTimeout> | null = null;

// Keep enough metadata to restore presence when the player resumes.
let timedOutSession: ReturnType<typeof getRawState> | null = null;

export function isTrackedTab(tabId: number): boolean {
    return getRawState().tabId === tabId || timedOutSession?.tabId === tabId;
}

/**
 * Initializes the Discord gateway with the ready state callback.
 * Resets isGatewayReady to false and wires up the onReadyChange callback.
 */
export async function initGateway(): Promise<void> {
    await isGatewayReady.setValue(false);
    gateway.setReadyChangeCallback((ready) => {
        void isGatewayReady.setValue(ready);
    });
}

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
        titleAsActivityName.watch(() =>
            publishPresence("customization/titleAsActivityName"),
        ),
        privacyEnabled.watch(() =>
            publishPresence("customization/privacyEnabled"),
        ),
        disabledSites.watch(async (newDisabled) => {
            const disabledSet = new Set(newDisabled ?? []);
            if (hasActiveSession()) {
                const rawState = getRawState();
                if (rawState.siteKey && disabledSet.has(rawState.siteKey)) {
                    clearActivityTimeout();
                    await clearPresence("site_disabled");
                }
            }
        }),
    ];
}

async function buildResolvedPayload(
    rawState: ReturnType<typeof getRawState>,
): Promise<AnimeState | null> {
    if (!rawState.title) return null;

    const [
        privacyEnabledValue,
        showEpisodeTitleValue,
        titleAsActivityNameValue,
        showProgressBarValue,
    ] = await Promise.all([
        privacyEnabled.getValue(),
        showEpisodeTitle.getValue(),
        titleAsActivityName.getValue(),
        showProgressBar.getValue(),
    ]);

    const privacy = privacyEnabledValue === true;
    const showEpisode = showEpisodeTitleValue !== false;
    const useTitleAsActivity = titleAsActivityNameValue !== false;
    const showProgress = showProgressBarValue !== false;

    if (privacy) {
        const resolved: AnimeState = {
            title: "Anime",
            episode: "Private Session",
            episodeName: undefined,
            coverUrl: "",
            isPaused: rawState.isPaused,
            currentMs: 0,
            durationMs: 0,
            activityName: "Anime",
            siteKey: undefined,
            siteName: undefined,
            pageUrl: undefined,
            updatedAt: undefined,
        };
        return resolved;
    }

    const resolvedCoverUrl = await resolveCoverUrl(
        rawState.coverUrl,
        rawState.title,
    );

    const sanitizedCoverUrl = sanitizeCoverUrl(resolvedCoverUrl);

    const sanitizedTitle = sanitizeString(
        rawState.title ?? "",
        MAX_TITLE_LENGTH,
    );

    const sanitizedEpisode = sanitizeString(
        rawState.episode ?? "",
        MAX_EPISODE_LENGTH,
    );

    const sanitizedEpisodeName =
        showEpisode && rawState.episodeName
            ? sanitizeString(rawState.episodeName, MAX_EPISODE_NAME_LENGTH)
            : undefined;

    const resolved: AnimeState = {
        title: sanitizedTitle,
        episode: sanitizedEpisode,
        episodeName: sanitizedEpisodeName,
        coverUrl: sanitizedCoverUrl ?? "",
        isPaused: rawState.isPaused,
        // Preserve timestamps even when paused so the popup progress bar
        // and elapsed-time ticking stay accurate on pause.
        currentMs: rawState.currentMs,
        durationMs: rawState.durationMs,
        showProgress,
        activityName:
            useTitleAsActivity && sanitizedTitle ? sanitizedTitle : "Anime",
        siteKey: rawState.siteKey ?? undefined,
        siteName: rawState.siteKey
            ? strategyByKey[rawState.siteKey]?.displayName
            : undefined,
        pageUrl: rawState.pageUrl ?? undefined,
        updatedAt: Date.now(),
    };

    return resolved;
}

export function clearPlaybackSession(): void {
    clearActivityTimeout();
    timedOutSession = null;
    clearAnimeState();
}

async function performClearPresence(context: string): Promise<void> {
    const session = getRawState();
    clearPlaybackSession();
    if (context === "timeout" && session.title) timedOutSession = session;
    void onSessionEnd(context);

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
    await currentAnimeState.setValue(null);
}

export async function publishPresence(context: string): Promise<void> {
    // Serialize presence updates through a promise queue to prevent
    // out-of-order TIME_UPDATE/INFO_UPDATE from overwriting customization changes.
    const next = publishPresenceQueue.then(async () => {
        if (!hasActiveSession()) return;

        const activityEnabledValue = await activityEnabled.getValue();
        if (!activityEnabledValue) {
            await performClearPresence("activity_disabled");
            return;
        }

        const rawState = getRawState();
        const resolvedPayload = await buildResolvedPayload(rawState);
        if (!resolvedPayload) {
            await performClearPresence("no_resolved_payload");
            return;
        }

        // Re-check session validity after async buildResolvedPayload to prevent
        // races where session was cleared while building the payload.
        if (!hasActiveSession()) {
            await performClearPresence("session_cleared_during_build");
            return;
        }

        try {
            await gateway.setActivity({
                type: resolvedPayload.isPaused ? "PAUSED" : "WATCHING",
                ...resolvedPayload,
            });
        } catch (err) {
            logger.error(`[${context}]`, err);
        }

        await currentAnimeState.setValue(resolvedPayload);
    });

    publishPresenceQueue = next.catch(() => {});
    return next;
}

export async function clearPresence(
    context: string,
    expectedTimeout?: ReturnType<typeof setTimeout>,
): Promise<void> {
    // Serialize through the same queue as publishPresence to prevent races
    const next = publishPresenceQueue.then(async () => {
        if (
            expectedTimeout !== undefined &&
            activityTimeout !== expectedTimeout
        )
            return;
        await performClearPresence(context);
    });

    publishPresenceQueue = next.catch(() => {});
    return next;
}

export function resetActivityTimeout(): void {
    if (activityTimeout) clearTimeout(activityTimeout);
    const timeout = setTimeout(() => {
        void clearPresence("timeout", timeout).catch((error: unknown) => {
            logger.error("[presence timeout]", error);
        });
    }, settingsState.resetActivityTimeout * 1000);
    activityTimeout = timeout;
}

export function clearActivityTimeout(): void {
    if (activityTimeout) clearTimeout(activityTimeout);
    activityTimeout = null;
}

export async function reinjectContentScripts(): Promise<void> {
    const { content_scripts: contentScripts = [] } =
        browser.runtime.getManifest();

    for (const cs of contentScripts) {
        if (!cs.js?.length || !cs.matches?.length) continue;

        const tabs = await browser.tabs.query({ url: cs.matches });

        // Filter tabs first to ensure index alignment with Promise.allSettled results
        const injectableTabs = tabs.filter(
            (tab): tab is typeof tab & { id: number } =>
                typeof tab.id === "number" && !tab.discarded,
        );

        // Use Promise.allSettled to continue even if individual injections fail
        const results = await Promise.allSettled(
            injectableTabs.map((tab) =>
                browser.scripting.executeScript({
                    target: {
                        tabId: tab.id,
                        allFrames: cs.all_frames ?? false,
                    },
                    files: cs.js as never,
                }),
            ),
        );

        for (const [index, result] of results.entries()) {
            const tab = injectableTabs[index];
            if (result.status === "rejected") {
                logger.warn(
                    "[reinject] Failed for tab:",
                    tab?.url,
                    result.reason,
                );
            }
        }
    }
}

export async function handleInfoUpdate(
    message: Extract<RuntimeMessage, { type: "INFO_UPDATE" }>,
    sender: { tab?: { id?: number; active?: boolean } },
): Promise<void> {
    if (sender.tab?.id === undefined) {
        logger.log("[handleInfoUpdate] Ignoring update from tab without id");
        return;
    }

    const activityEnabledValue = await activityEnabled.getValue();
    if (!activityEnabledValue) return;

    const { siteKey, metadata, pageUrl, isPaused } = message;

    const disabledSitesValue = await disabledSites.getValue();
    const disabledSet = new Set(disabledSitesValue ?? []);
    if (disabledSet.has(siteKey)) {
        logger.log(
            `[handleInfoUpdate] Ignoring update from disabled site: ${siteKey}`,
        );
        return;
    }

    const senderTabId = sender.tab.id;
    const wasActiveSession = hasActiveSession();
    const rawStateBefore = getRawState();

    // Same-episode metadata polls cannot tell whether an embedded player resumed.
    if (
        timedOutSession?.tabId === senderTabId &&
        timedOutSession.siteKey === siteKey &&
        timedOutSession.pageUrl === pageUrl &&
        timedOutSession.title === metadata.title &&
        timedOutSession.episode === metadata.episode
    )
        return;

    // Only reject inactive tab if there's already an active session from a different tab
    const rawState = getRawState();
    if (
        hasActiveSession() &&
        rawState.tabId !== senderTabId &&
        !sender.tab.active
    ) {
        logger.log(
            "[handleInfoUpdate] Ignoring update from inactive tab (active session exists on different tab)",
        );
        return;
    }

    // Make same-episode INFO_UPDATE polls a no-op on active sessions.
    // If we already have an active session for the same tabId, title, and episode,
    // return early without modifying rawState.isPaused, touching timeouts,
    // or sending a duplicate Discord presence payload without timestamps.
    if (
        wasActiveSession &&
        rawStateBefore.tabId === senderTabId &&
        rawStateBefore.siteKey === siteKey &&
        rawStateBefore.title === metadata.title &&
        rawStateBefore.episode === metadata.episode
    ) {
        return;
    }

    timedOutSession = null;
    clearActivityTimeout();

    // Resolve isPaused for new sessions.
    // When isPaused is undefined (iframe player not yet reported), initialize with
    // isPaused: true so Discord shows "paused" rather than "playing" without timestamps
    // until the first TIME_UPDATE arrives from the <video> element.
    const resolvedIsPausedForNewSession =
        isPaused ?? (wasActiveSession ? rawStateBefore.isPaused : true);

    // If this is a new session, start heartbeat tracking.
    // We now ALWAYS start tracking (even when paused) so that:
    // - tabId gets bound to the session for TIME_UPDATE routing
    // - cross-origin player iframes can send TIME_UPDATE and be matched
    // - heartbeat system knows about the session and can resume on unpause
    // The only thing we DON'T do for paused sessions is send analytics ping.
    if (!wasActiveSession) {
        updateProgressStats({ isPaused: resolvedIsPausedForNewSession });
        void onSessionStart(siteKey);
    }

    updateAnimeMetadata({
        title: metadata.title ?? null,
        episode: metadata.episode ?? null,
        episodeName: metadata.episodeName ?? undefined,
        coverUrl: metadata.coverUrl ?? null,
        siteKey,
        tabId: senderTabId,
        pageUrl,
    });

    // If this is a new session, send analytics ping only when not paused
    // (resume/unpause will be handled by TIME_UPDATE and recordPlaybackTick)
    if (!wasActiveSession && !resolvedIsPausedForNewSession) {
        void sendAnalyticsPing(siteKey);
    } else if (
        wasActiveSession &&
        (rawStateBefore.tabId !== senderTabId ||
            rawStateBefore.siteKey !== siteKey ||
            rawStateBefore.title !== metadata.title ||
            rawStateBefore.episode !== metadata.episode)
    ) {
        // Episode changed - flush current watchtime for the previous episode
        void onSessionStart(siteKey);
        void flushWatchTime("episode_change", true);
    }

    // Record site usage for telemetry (debounced)
    recordSiteUsage(siteKey);

    if (sender.tab.active === false) resetActivityTimeout();

    const { shouldUpdate, newEstimatedStart } =
        evaluateDiscordUpdate("INFO_UPDATE");
    if (!shouldUpdate) return;

    // Determine if timestamps will be sent (matching gateway logic)
    const rawStateAfter = getRawState();
    const hasTimestamps =
        !rawStateAfter.isPaused &&
        rawStateAfter.currentMs > 0 &&
        rawStateAfter.durationMs > 0;

    commitBroadcast(newEstimatedStart, hasTimestamps);
    await publishPresence("setActivity/info_update");
}

export async function handleTimeUpdate(
    message: Extract<RuntimeMessage, { type: "TIME_UPDATE" }>,
    sender: { tab?: { id?: number; active?: boolean } },
): Promise<void> {
    if (sender.tab?.id === undefined) {
        logger.log("[handleTimeUpdate] Ignoring update from tab without id");
        return;
    }

    const activityEnabledValue = await activityEnabled.getValue();
    if (!activityEnabledValue) return;

    const { progress } = message;
    const senderTabId = sender.tab.id;
    const disabled = await disabledSites.getValue();

    const activeSession = getRawState();
    const suspended =
        timedOutSession?.tabId === senderTabId ? timedOutSession : null;
    const session =
        activeSession.tabId === senderTabId ? activeSession : suspended;
    if (!session || (session.siteKey && disabled?.includes(session.siteKey)))
        return;

    const isPaused = progress.isPaused ?? false;
    if (session === suspended) {
        // Embedded players may resolve to a different scraper on shared hosts.
        // The saved episode and tab own the session; the player only supplies progress.
        if (sender.tab.active === false || progress.isPaused === undefined)
            return;
        timedOutSession = null;
        updateAnimeMetadata({
            title: session.title,
            episode: session.episode,
            episodeName: session.episodeName,
            coverUrl: session.coverUrl,
            siteKey: session.siteKey ?? undefined,
            tabId: senderTabId,
            pageUrl: session.pageUrl ?? undefined,
        });
        if (session.siteKey) void onSessionStart(session.siteKey);
    }

    const isActiveTab = sender.tab.active === true;

    // Record playback tick for watchtime tracking - MUST be called before any early returns
    // to ensure we capture all playback time, regardless of Discord presence throttle
    void recordPlaybackTick({
        currentMs: progress.currentMs ?? 0,
        isPaused,
        isActiveTab,
        siteKey: session.siteKey ?? "unknown",
    });

    updateProgressStats({
        currentMs: progress.currentMs ?? 0,
        durationMs: progress.durationMs ?? 0,
        isPaused,
    });

    // The timeout applies to background tabs. Paused playback in the
    // active tab keeps its presence and progress without earning watch time.
    if (isActiveTab) clearActivityTimeout();

    const { shouldUpdate, newEstimatedStart } =
        evaluateDiscordUpdate("TIME_UPDATE");
    if (!shouldUpdate) return;

    // Determine if timestamps will be sent (matching gateway logic)
    const rawStateAfter = getRawState();
    const hasTimestamps =
        !rawStateAfter.isPaused &&
        rawStateAfter.currentMs > 0 &&
        rawStateAfter.durationMs > 0;

    commitBroadcast(newEstimatedStart, hasTimestamps);
    await publishPresence("setActivity/time_update");
}

export async function handleStopped(
    _message: Extract<RuntimeMessage, { type: "STOPPED" }>,
    sender: { tab?: { id?: number; active?: boolean } },
): Promise<void> {
    if (sender.tab?.id === undefined) {
        logger.log("[handleStopped] Ignoring STOPPED from tab without id");
        return;
    }

    if (!isTrackedTab(sender.tab.id)) return;

    await clearPresence("stopped");
}
