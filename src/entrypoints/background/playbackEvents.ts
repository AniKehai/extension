import {
    flushWatchTime,
    onSessionStart,
    recordPlaybackTick,
} from "@/domains/leaderboard";
import {
    commitBroadcast,
    evaluateDiscordUpdate,
    getRawState,
    hasActiveSession,
    updateAnimeMetadata,
    updateProgressStats,
} from "@/domains/playback";
import {
    recordSiteUsage,
    sendAnalyticsPing,
} from "@/domains/telemetry/batcher";
import { logger } from "@/shared/logger";
import { activityEnabled, disabledSites } from "@/shared/storage";
import type { RuntimeMessage } from "@/shared/types";

import {
    clearActivityTimeout,
    clearPresence,
    forgetTimedOutSession,
    isTrackedTab,
    publishPresence,
    resetActivityTimeout,
    timedOutSession,
} from "./state";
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

    forgetTimedOutSession();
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
        forgetTimedOutSession();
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
