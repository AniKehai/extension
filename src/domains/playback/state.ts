import type { AnimeMetadata, AnimeState, ProgressStats } from "@/shared/types";

interface InternalAnimeState {
    anilistId?: number;
    title: string | null;
    episode: string | null;
    episodeName: string | undefined;
    coverUrl: string | null;
    isPaused: boolean;
    currentMs: number;
    durationMs: number;
    siteKey: string | null;
    tabId: number | null;
    windowId?: number;
    pageUrl: string | null;
    updatedAt: number;
}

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
    pageUrl: null,
    updatedAt: Date.now(),
};

let currentAnimeState: InternalAnimeState = { ...initialInternalState };

interface BroadcastState {
    anilistId?: number;
    pageUrl?: string | null;
    siteKey?: string | null;
    title: string | null;
    episode: string | null;
    coverUrl: string;
    episodeName: string | undefined;
    isPaused: boolean;
    estimatedStart: number;
    durationMs: number;
    hasTimestamps: boolean;
}

let lastBroadcast: BroadcastState = {
    title: null,
    episode: null,
    coverUrl: "",
    episodeName: undefined,
    isPaused: false,
    estimatedStart: 0,
    durationMs: 0,
    hasTimestamps: false,
};

let lastValidMetadataTime = 0;
const METADATA_TTL = 30_000;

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
        hasTimestamps: false,
    };
    lastValidMetadataTime = 0;
}

export function updateAnimeMetadata(
    metadata: Partial<AnimeMetadata> & {
        siteKey?: string;
        tabId?: number;
        windowId?: number;
        pageUrl?: string;
    },
): void {
    if ("anilistId" in metadata)
        currentAnimeState.anilistId = metadata.anilistId;
    if (metadata.title !== undefined) currentAnimeState.title = metadata.title;
    if (metadata.episode !== undefined)
        currentAnimeState.episode = metadata.episode;
    if (metadata.episodeName !== undefined)
        currentAnimeState.episodeName = metadata.episodeName ?? undefined;
    if (metadata.coverUrl !== undefined)
        currentAnimeState.coverUrl = metadata.coverUrl;
    if (metadata.siteKey !== undefined)
        currentAnimeState.siteKey = metadata.siteKey;
    if ("windowId" in metadata) currentAnimeState.windowId = metadata.windowId;
    if (metadata.tabId !== undefined) currentAnimeState.tabId = metadata.tabId;
    if (metadata.pageUrl !== undefined)
        currentAnimeState.pageUrl = metadata.pageUrl;
}

export function updateProgressStats(progress: Partial<ProgressStats>): void {
    if (progress.currentMs !== undefined)
        currentAnimeState.currentMs = progress.currentMs ?? 0;
    if (progress.durationMs !== undefined)
        currentAnimeState.durationMs = progress.durationMs ?? 0;
    if (progress.isPaused !== undefined)
        currentAnimeState.isPaused = progress.isPaused ?? false;
    currentAnimeState.updatedAt = Date.now();
}

export function evaluateDiscordUpdate(
    messageType: "INFO_UPDATE" | "TIME_UPDATE",
): { shouldUpdate: boolean; newEstimatedStart: number } {
    const newEstimatedStart =
        messageType === "TIME_UPDATE"
            ? Date.now() - currentAnimeState.currentMs
            : lastBroadcast.estimatedStart;

    const timeDrift = Math.abs(
        newEstimatedStart - lastBroadcast.estimatedStart,
    );

    const hasInfoChanged =
        currentAnimeState.title !== lastBroadcast.title ||
        currentAnimeState.episode !== lastBroadcast.episode ||
        currentAnimeState.anilistId !== lastBroadcast.anilistId ||
        currentAnimeState.pageUrl !== lastBroadcast.pageUrl ||
        currentAnimeState.siteKey !== lastBroadcast.siteKey ||
        (currentAnimeState.coverUrl ?? "") !== lastBroadcast.coverUrl ||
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
        messageType === "TIME_UPDATE";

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

    // If we previously had no timestamps (started at 00:00) and now have valid
    // progress (currentMs > 0, durationMs > 0), force an update to send timestamps.
    const hadNoTimestamps =
        !lastBroadcast.hasTimestamps &&
        currentAnimeState.currentMs > 0 &&
        currentAnimeState.durationMs > 0 &&
        !currentAnimeState.isPaused;

    const shouldUpdate =
        hasInfoChanged ||
        hasStateChanged ||
        hasDurationChanged ||
        hasTimeDrifted ||
        hadNoTimestamps;

    if (!isCurrentEmpty && (messageType === "INFO_UPDATE" || shouldUpdate)) {
        lastValidMetadataTime = Date.now();
    }

    return { shouldUpdate, newEstimatedStart };
}

export function commitBroadcast(
    newEstimatedStart: number,
    hasTimestamps: boolean,
): void {
    lastBroadcast = {
        title: currentAnimeState.title,
        anilistId: currentAnimeState.anilistId,
        pageUrl: currentAnimeState.pageUrl,
        siteKey: currentAnimeState.siteKey,
        episode: currentAnimeState.episode,
        coverUrl: currentAnimeState.coverUrl ?? "",
        episodeName: currentAnimeState.episodeName,
        isPaused: currentAnimeState.isPaused,
        estimatedStart: newEstimatedStart,
        durationMs: currentAnimeState.durationMs,
        hasTimestamps,
    };
}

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
        siteKey: currentAnimeState.siteKey ?? undefined,
        pageUrl: currentAnimeState.pageUrl ?? undefined,
        updatedAt: currentAnimeState.updatedAt,
    };
}

export function getRawState(): InternalAnimeState {
    return { ...currentAnimeState };
}

export function hasActiveSession(): boolean {
    return currentAnimeState.title !== null;
}
