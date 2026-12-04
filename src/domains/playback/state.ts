import type { AnimeMetadata, AnimeState, ProgressStats } from "@/shared/types";

/**
 * Internal state that can be null/undefined during initialization
 */
interface InternalAnimeState {
    title: string | null;
    episode: string | null;
    episodeName: string | undefined;
    coverUrl: string | null;
    isPaused: boolean;
    currentMs: number;
    durationMs: number;
    siteKey: string | null;
    tabId: number | null;
}

/**
 * Initial internal state
 */
const initialInternalState: InternalAnimeState = {
    title: null,
    episode: null,
    episodeName: undefined,
    coverUrl: null,
    isPaused: false,
    currentMs: 0,
    durationMs: 0,
    siteKey: null,
    tabId: null,
};

/**
 * Mutable current state - single source of truth for playback
 */
let currentAnimeState: InternalAnimeState = { ...initialInternalState };

/**
 * Last broadcast state for deduplication
 */
interface BroadcastState {
    title: string | null;
    episode: string | null;
    coverUrl: string;
    episodeName: string | undefined;
    isPaused: boolean;
    estimatedStart: number;
    durationMs: number;
}

let lastBroadcast: BroadcastState = {
    title: null,
    episode: null,
    coverUrl: "",
    episodeName: undefined,
    isPaused: false,
    estimatedStart: 0,
    durationMs: 0,
};

let lastValidMetadataTime = 0;
const METADATA_TTL = 30_000; // 30 seconds

/**
 * Resets the current anime state to initial
 */
export function clearAnimeState(): void {
    currentAnimeState = { ...initialInternalState };

    lastBroadcast = {
        title: null,
        episode: null,
        coverUrl: "",
        episodeName: undefined,
        isPaused: false,
        estimatedStart: 0,
        durationMs: 0,
    };
    lastValidMetadataTime = 0;
}

/**
 * Updates both anime metadata and progress stats in one call
 * This is the primary update function for the new simplified flow
 */
export function updateAnimeState(update: {
    title: string | null;
    episode: string | null;
    episodeName: string | undefined;
    coverUrl: string | null;
    siteKey: string | null;
    currentMs: number;
    durationMs: number;
    isPaused: boolean;
}): void {
    currentAnimeState.title = update.title;
    currentAnimeState.episode = update.episode;
    currentAnimeState.episodeName = update.episodeName;
    currentAnimeState.coverUrl = update.coverUrl;
    currentAnimeState.siteKey = update.siteKey;
    currentAnimeState.currentMs = update.currentMs;
    currentAnimeState.durationMs = update.durationMs;
    currentAnimeState.isPaused = update.isPaused;
}

/**
 * Updates anime metadata (title, episode, cover, site) - kept for backward compat
 */
export function updateAnimeMetadata(
    metadata: Partial<AnimeMetadata> & { siteKey?: string; tabId?: number },
): void {
    if (metadata.title !== undefined) currentAnimeState.title = metadata.title;
    if (metadata.episode !== undefined)
        currentAnimeState.episode = metadata.episode;
    if (metadata.episodeName !== undefined)
        currentAnimeState.episodeName = metadata.episodeName ?? undefined;
    if (metadata.coverUrl !== undefined)
        currentAnimeState.coverUrl = metadata.coverUrl;
    if (metadata.siteKey !== undefined)
        currentAnimeState.siteKey = metadata.siteKey;
    if (metadata.tabId !== undefined) currentAnimeState.tabId = metadata.tabId;
}

/**
 * Updates progress stats (time, paused state) - kept for backward compat
 */
export function updateProgressStats(progress: Partial<ProgressStats>): void {
    if (progress.currentMs !== undefined)
        currentAnimeState.currentMs = progress.currentMs ?? 0;
    if (progress.durationMs !== undefined)
        currentAnimeState.durationMs = progress.durationMs ?? 0;
    if (progress.isPaused !== undefined)
        currentAnimeState.isPaused = progress.isPaused ?? false;
}

/**
 * Evaluates whether a Discord presence update should be sent
 * Now handles FULL_UPDATE (content script does change detection)
 */
export function evaluateDiscordUpdate(
    messageType: "FULL_UPDATE" | "INFO_UPDATE" | "TIME_UPDATE",
): { shouldUpdate: boolean; newEstimatedStart: number } {
    const newEstimatedStart =
        messageType === "FULL_UPDATE" || messageType === "TIME_UPDATE"
            ? Date.now() - currentAnimeState.currentMs
            : lastBroadcast.estimatedStart;

    const timeDrift = Math.abs(
        newEstimatedStart - lastBroadcast.estimatedStart,
    );

    const hasInfoChanged =
        currentAnimeState.title !== lastBroadcast.title ||
        currentAnimeState.episode !== lastBroadcast.episode ||
        currentAnimeState.coverUrl !== lastBroadcast.coverUrl ||
        currentAnimeState.episodeName !== lastBroadcast.episodeName;

    const hasStateChanged =
        currentAnimeState.isPaused !== lastBroadcast.isPaused;

    const hasDurationChanged =
        Math.abs(currentAnimeState.durationMs - lastBroadcast.durationMs) >
        1000;

    const hasTimeDrifted =
        !currentAnimeState.isPaused &&
        currentAnimeState.durationMs > 0 &&
        timeDrift > 2500 &&
        (messageType === "TIME_UPDATE" || messageType === "FULL_UPDATE");

    const isCurrentEmpty = currentAnimeState.title === null;
    const isPrevEmpty =
        lastBroadcast.title === null || lastBroadcast.title === "";

    if (isCurrentEmpty && !isPrevEmpty) {
        const timeSinceValidMetadata = Date.now() - lastValidMetadataTime;
        if (timeSinceValidMetadata < METADATA_TTL) {
            return { shouldUpdate: false, newEstimatedStart };
        }
    }

    if (isCurrentEmpty && isPrevEmpty) {
        return { shouldUpdate: false, newEstimatedStart };
    }

    // For FULL_UPDATE, the content script already did change detection
    // So we should update if there's any meaningful change or it's the first update
    const shouldUpdate =
        messageType === "FULL_UPDATE"
            ? hasInfoChanged ||
              hasStateChanged ||
              hasDurationChanged ||
              !hasActiveSession() // First update
            : hasInfoChanged ||
              hasStateChanged ||
              hasDurationChanged ||
              hasTimeDrifted;

    if (
        !isCurrentEmpty &&
        (messageType === "FULL_UPDATE" ||
            messageType === "INFO_UPDATE" ||
            shouldUpdate)
    ) {
        lastValidMetadataTime = Date.now();
    }

    return { shouldUpdate, newEstimatedStart };
}

/**
 * Commits the current state as the last broadcast state
 */
export function commitBroadcast(newEstimatedStart: number): void {
    lastBroadcast = {
        title: currentAnimeState.title,
        episode: currentAnimeState.episode,
        coverUrl: currentAnimeState.coverUrl ?? "",
        episodeName: currentAnimeState.episodeName,
        isPaused: currentAnimeState.isPaused,
        estimatedStart: newEstimatedStart,
        durationMs: currentAnimeState.durationMs,
    };
}

/**
 * Gets a copy of the current state as AnimeState (non-nullable fields for external consumers)
 * Returns null if no active session
 */
export function getCurrentState(): AnimeState | null {
    if (currentAnimeState.title === null) return null;

    return {
        title: currentAnimeState.title ?? "",
        episode: currentAnimeState.episode ?? "",
        episodeName: currentAnimeState.episodeName,
        coverUrl: currentAnimeState.coverUrl ?? "",
        isPaused: currentAnimeState.isPaused,
        currentMs: currentAnimeState.currentMs,
        durationMs: currentAnimeState.durationMs,
    };
}

/**
 * Gets the raw internal state (for lease manager, etc.)
 */
export function getRawState(): InternalAnimeState {
    return { ...currentAnimeState };
}

/**
 * Checks if there's an active anime session
 */
export function hasActiveSession(): boolean {
    return currentAnimeState.title !== null;
}

/**
 * Gets the current state as a payload suitable for Discord activity
 * Only returns non-null values for required fields
 */
export function getActivityPayload(): AnimeState | null {
    return getCurrentState();
}
