import { onSessionStart, recordPlaybackTick } from "@/domains/leaderboard";
import {
    commitBroadcast,
    evaluateDiscordUpdate,
    getRawState,
    hasActiveSession,
    updateAnimeMetadata,
    updateProgressStats,
} from "@/domains/playback";
import { sendAnalyticsPing } from "@/domains/telemetry";
import { logger } from "@/shared/logger";
import { activityEnabled, disabledSites } from "@/shared/storage";
import type { RuntimeMessage } from "@/shared/types";

import {
    authState,
    clearActivityTimeout,
    clearPresence,
    forgetTimedOutSession,
    isTrackedTab,
    publishPresence,
    resetActivityTimeout,
    settingsState,
    timedOutSession,
} from "./state";

// A stop or a newer page poll can arrive while the previous poll reads storage.
let episodeStart = 0;
let lastProgress = 0;
let playerFrame: number | undefined;
function readSettings() {
    return Promise.all([activityEnabled.getValue(), disabledSites.getValue()]);
}

// Each main-frame poll owns its progress until superseded or cancelled.
// Register the metadata continuation first so progress sees the new episode.
type Poll = {
    sampledAt: number;
    pending?: ReturnType<typeof readSettings>;
    accepted: boolean;
};
const polls = new Map<number, Poll>();

export function cancelPendingInfo(tabId: number): void {
    polls.delete(tabId);
}

export async function handleInfoUpdate(
    message: Extract<RuntimeMessage, { type: "INFO_UPDATE" }>,
    sender: {
        frameId?: number;
        tab?: { id?: number; active?: boolean; windowId?: number };
    },
): Promise<void> {
    if (sender.tab?.id === undefined) {
        logger.log("[handleInfoUpdate] Ignoring update from tab without id");
        return;
    }

    const senderTabId = sender.tab.id;
    const sampledAt = message.sampledAt ?? Date.now();
    const previous = polls.get(senderTabId);
    if (previous && sampledAt < previous.sampledAt) return;
    const { siteKey, metadata, pageUrl, isPaused } = message;
    const pending = readSettings();
    const poll: Poll = { sampledAt, pending, accepted: false };
    polls.set(senderTabId, poll);
    const [enabled, disabledSitesValue] = await pending;
    poll.pending = undefined;
    if (polls.get(senderTabId) !== poll) return;
    if (!enabled) return;
    if (authState.isLoggingOut || !metadata.title || !metadata.episode) return;
    const disabledSet = new Set(disabledSitesValue ?? []);
    if (disabledSet.has(siteKey)) {
        logger.log(
            `[handleInfoUpdate] Ignoring update from disabled site: ${siteKey}`,
        );
        return;
    }

    const wasActiveSession = hasActiveSession();
    const rawStateBefore = getRawState();

    // Same-episode metadata polls cannot tell whether an embedded player resumed.
    if (
        timedOutSession?.tabId === senderTabId &&
        timedOutSession.siteKey === siteKey &&
        timedOutSession.pageUrl === pageUrl &&
        timedOutSession.title === metadata.title &&
        timedOutSession.episode === metadata.episode
    ) {
        poll.accepted = true;
        return;
    }

    // Only reject inactive tab if there's already an active session from a different tab
    if (
        wasActiveSession &&
        rawStateBefore.tabId !== senderTabId &&
        !sender.tab.active
    ) {
        logger.log(
            "[handleInfoUpdate] Ignoring update from inactive tab (active session exists on different tab)",
        );
        return;
    }

    poll.accepted = true;
    const sameEpisode =
        wasActiveSession &&
        rawStateBefore.tabId === senderTabId &&
        rawStateBefore.siteKey === siteKey &&
        rawStateBefore.title === metadata.title &&
        rawStateBefore.episode === metadata.episode;

    if (sameEpisode) {
        if (
            rawStateBefore.windowId === sender.tab.windowId &&
            rawStateBefore.pageUrl === pageUrl &&
            rawStateBefore.anilistId === metadata.anilistId &&
            rawStateBefore.coverUrl === (metadata.coverUrl ?? null) &&
            rawStateBefore.episodeName === (metadata.episodeName ?? undefined)
        )
            return;
    } else {
        episodeStart = sampledAt;
        lastProgress = 0;
        playerFrame = undefined;
        forgetTimedOutSession();
        clearActivityTimeout();
        updateProgressStats({
            currentMs: 0,
            durationMs: 0,
            isPaused: isPaused ?? true,
        });
        void onSessionStart(siteKey);
        void sendAnalyticsPing();
        if (sender.tab.active === false) resetActivityTimeout();
    }

    updateAnimeMetadata({
        title: metadata.title ?? null,
        episode: metadata.episode ?? null,
        episodeName: metadata.episodeName ?? null,
        anilistId: metadata.anilistId,
        coverUrl: metadata.coverUrl ?? null,
        siteKey,
        tabId: senderTabId,
        windowId: sender.tab.windowId,
        pageUrl,
    });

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
    sender: {
        frameId?: number;
        tab?: { id?: number; active?: boolean; windowId?: number };
    },
): Promise<void> {
    if (sender.tab?.id === undefined) {
        logger.log("[handleTimeUpdate] Ignoring update from tab without id");
        return;
    }

    const sampledAt = message.sampledAt ?? Date.now();
    const { currentMs, durationMs, isPaused } = message.progress;
    if (
        typeof isPaused !== "boolean" ||
        currentMs == null ||
        durationMs == null ||
        !Number.isSafeInteger(currentMs) ||
        !Number.isSafeInteger(durationMs) ||
        currentMs < 0 ||
        durationMs < 0 ||
        (durationMs > 0 && currentMs > durationMs)
    )
        return;

    const senderTabId = sender.tab.id;
    const poll = polls.get(senderTabId);
    if (!poll) return;
    const [enabled, disabled] = await (poll.pending ?? readSettings());
    if (!poll.accepted || polls.get(senderTabId) !== poll) return;
    if (!enabled || authState.isLoggingOut) return;
    const activeSession = getRawState();
    const suspended =
        timedOutSession?.tabId === senderTabId ? timedOutSession : null;
    const session =
        activeSession.tabId === senderTabId ? activeSession : suspended;
    if (!session || (session.siteKey && disabled?.includes(session.siteKey)))
        return;

    // Discard samples captured before an episode switch, including reads that
    // completed out of order. A paused secondary frame cannot pause a live one.
    if (sampledAt < episodeStart || sampledAt < lastProgress) return;
    if (
        session !== suspended &&
        playerFrame !== undefined &&
        sender.frameId !== playerFrame &&
        sampledAt - lastProgress <
            settingsState.checkActivityInterval * 2000 + 1000 &&
        (isPaused || !activeSession.isPaused)
    )
        return;
    if (session === suspended) {
        // Embedded players may resolve to a different scraper on shared hosts.
        // The saved episode and tab own the session; the player only supplies progress.
        if (sender.tab.active !== true) return;
        forgetTimedOutSession();
        updateAnimeMetadata({
            title: session.title,
            anilistId: session.anilistId,
            episode: session.episode,
            episodeName: session.episodeName,
            coverUrl: session.coverUrl,
            siteKey: session.siteKey ?? undefined,
            tabId: senderTabId,
            windowId: sender.tab.windowId,
            pageUrl: session.pageUrl ?? undefined,
        });
        if (session.siteKey) void onSessionStart(session.siteKey);
    }

    playerFrame = sender.frameId;
    lastProgress = sampledAt;
    const isActiveTab = sender.tab.active === true;

    // Record playback tick for watchtime tracking - MUST be called before any early returns
    // to ensure we capture all playback time, regardless of Discord presence throttle
    void recordPlaybackTick({
        currentMs,
        isPaused,
        isActiveTab,
        siteKey: session.siteKey ?? "unknown",
    });

    updateProgressStats({
        currentMs,
        durationMs,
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
    sender: {
        frameId?: number;
        tab?: { id?: number; active?: boolean; windowId?: number };
    },
): Promise<void> {
    if (sender.tab?.id === undefined) {
        logger.log("[handleStopped] Ignoring STOPPED from tab without id");
        return;
    }

    const poll = polls.get(sender.tab.id);
    if (poll && (_message.sampledAt ?? Date.now()) < poll.sampledAt) return;
    cancelPendingInfo(sender.tab.id);
    if (!isTrackedTab(sender.tab.id)) return;

    await clearPresence("stopped");
}
