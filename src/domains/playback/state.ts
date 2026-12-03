import {
    commitBroadcast as coreCommitBroadcast,
    evaluateDiscordUpdate as coreEvaluateDiscordUpdate,
} from "@/core/state/playback";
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
 * Resets the current anime state to initial
 */
export function clearAnimeState(): void {
    currentAnimeState = { ...initialInternalState };
}

/**
 * Updates anime metadata (title, episode, cover, site)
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
 * Updates progress stats (time, paused state)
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
 * Re-exports evaluateDiscordUpdate from core for backward compatibility during migration
 * This will be removed once all callers are updated
 */
export function evaluateDiscordUpdate(
    messageType: "INFO_UPDATE" | "TIME_UPDATE",
): { shouldUpdate: boolean; newEstimatedStart: number } {
    return coreEvaluateDiscordUpdate(messageType);
}

/**
 * Re-exports commitBroadcast from core for backward compatibility during migration
 * This will be removed once all callers are updated
 */
export function commitBroadcast(newEstimatedStart: number): void {
    coreCommitBroadcast(newEstimatedStart);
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
