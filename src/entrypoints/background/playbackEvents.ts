import { onSessionStart, recordPlaybackTick } from "@/leaderboard/heartbeat";
import { activityEnabled, disabledSites } from "@/lib/storage";
import type { RuntimeMessage } from "@/lib/types";
import {
    commitBroadcast,
    evaluateDiscordUpdate,
    getRawState,
    updateAnimeMetadata,
    updateProgressStats,
} from "@/playback";
import { sendAnalyticsPing } from "@/telemetry";
import {
    authState,
    clearActivityTimeout,
    clearPresence,
    expireMissingPlayer,
    isTrackedTab,
    markPlayerSample,
    playerGraceMs,
    publishPresence,
    resetActivityTimeout,
    settingsState,
} from "./state";

interface PlaybackSender {
    frameId?: number;
    tab?: { id?: number; active?: boolean; windowId?: number };
}

type Info = Extract<RuntimeMessage, { type: "INFO_UPDATE" }>;

interface Poll {
    info: Info;
    sampledAt: number;
    episodeStart: number;
    lastProgress: number;
    playerFrame?: number;
}

const polls = new Map<number, Poll>();

function currentSession(session: string | undefined) {
    return (
        !!session &&
        session === authState.playbackSession &&
        !authState.isLoggingOut
    );
}

export function resetPlaybackPolls() {
    polls.clear();
}

export function cancelPendingInfo(tabId: number): void {
    polls.delete(tabId);
}

function sameEpisode(previous: Info, next: Info) {
    return (
        previous.siteKey === next.siteKey &&
        previous.metadata.title === next.metadata.title &&
        previous.metadata.episode === next.metadata.episode &&
        previous.metadata.episodeKey === next.metadata.episodeKey
    );
}

// A watch page can keep its title long after its embedded player disappears.
// Keep metadata private to the tab until a player confirms playback.
export function handleInfoUpdate(message: Info, sender: PlaybackSender): void {
    const tabId = sender.tab?.id;
    if (tabId === undefined || !currentSession(message.playbackSession)) return;
    expireMissingPlayer();
    const sampledAt = message.sampledAt ?? Date.now();
    const previous = polls.get(tabId);
    if (previous && sampledAt < previous.sampledAt) return;
    if (!message.metadata.title || !message.metadata.episode) {
        polls.delete(tabId);
        return;
    }
    if (previous && sameEpisode(previous.info, message)) {
        previous.info = message;
        previous.sampledAt = sampledAt;
    } else {
        polls.set(tabId, {
            info: message,
            sampledAt,
            episodeStart: sampledAt,
            lastProgress: 0,
        });
    }
}

export async function handleTimeUpdate(
    message: Extract<RuntimeMessage, { type: "TIME_UPDATE" }>,
    sender: PlaybackSender,
): Promise<void> {
    const tabId = sender.tab?.id;
    if (tabId === undefined || !currentSession(message.playbackSession)) return;
    const poll = polls.get(tabId);
    if (!poll) return;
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
        (durationMs > 0 && currentMs > durationMs) ||
        (isPaused && !currentMs && !durationMs)
    )
        return;

    const [enabled, disabled] = await Promise.all([
        activityEnabled.getValue(),
        disabledSites.getValue(),
    ]);
    if (
        !enabled ||
        !currentSession(message.playbackSession) ||
        polls.get(tabId) !== poll
    )
        return;

    const { siteKey, metadata, pageUrl } = poll.info;
    const now = Date.now();
    if (
        disabled.includes(siteKey) ||
        sampledAt < poll.episodeStart ||
        sampledAt < poll.lastProgress ||
        sampledAt > now ||
        now - sampledAt >= playerGraceMs() ||
        now - poll.sampledAt >= playerGraceMs()
    )
        return;

    expireMissingPlayer();
    const active = getRawState();
    const isActiveTab = sender.tab?.active === true;
    // Once a background tab times out, only a foreground sample can reclaim it.
    if (!isActiveTab && active.tabId !== tabId) return;

    // A paused secondary frame must not take over a live player.
    if (
        active.tabId === tabId &&
        poll.playerFrame !== undefined &&
        sender.frameId !== poll.playerFrame &&
        sampledAt - poll.lastProgress <
            settingsState.checkActivityInterval * 2000 + 1000 &&
        (isPaused || !active.isPaused)
    )
        return;

    const newEpisode =
        active.tabId !== tabId ||
        active.siteKey !== siteKey ||
        active.title !== metadata.title ||
        active.episode !== metadata.episode ||
        active.episodeKey !== metadata.episodeKey;
    if (newEpisode) {
        clearActivityTimeout();
        void onSessionStart(siteKey);
        void sendAnalyticsPing();
        if (!isActiveTab) resetActivityTimeout();
    }

    poll.playerFrame = sender.frameId;
    poll.lastProgress = sampledAt;
    markPlayerSample(sampledAt);
    if (isActiveTab) clearActivityTimeout();

    updateAnimeMetadata({
        title: metadata.title ?? null,
        episodeKey: metadata.episodeKey,
        episode: metadata.episode ?? null,
        episodeName: metadata.episodeName ?? null,
        anilistId: metadata.anilistId,
        coverUrl: metadata.coverUrl ?? null,
        siteKey,
        tabId,
        windowId: sender.tab?.windowId,
        pageUrl,
    });
    updateProgressStats({ currentMs, durationMs, isPaused });
    void recordPlaybackTick({ currentMs, isPaused, isActiveTab, siteKey });

    const { shouldUpdate, newEstimatedStart } =
        evaluateDiscordUpdate("TIME_UPDATE");
    if (!shouldUpdate) return;
    commitBroadcast(
        newEstimatedStart,
        !isPaused && currentMs > 0 && durationMs > 0,
    );
    await publishPresence("setActivity/time_update");
}

export async function handleStopped(
    message: Extract<RuntimeMessage, { type: "STOPPED" }>,
    sender: PlaybackSender,
): Promise<void> {
    const tabId = sender.tab?.id;
    if (tabId === undefined || !currentSession(message.playbackSession)) return;
    const poll = polls.get(tabId);
    if (poll && (message.sampledAt ?? Date.now()) < poll.sampledAt) return;
    cancelPendingInfo(tabId);
    if (isTrackedTab(tabId)) await clearPresence("stopped");
}
