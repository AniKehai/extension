import { strategies } from "@/domains/scraper";

import {
    MAX_EPISODE_LENGTH,
    MAX_EPISODE_NAME_LENGTH,
    MAX_TITLE_LENGTH,
    sanitizeCoverUrl,
    sanitizeString,
} from "@/shared/sanitize";
import type {
    AnimeMetadata,
    ProgressStats,
    RuntimeMessage,
} from "@/shared/types";

let stoppedUrl: string | undefined;

export function resetIdleState() {
    stoppedUrl = undefined;
}

function resolveSite(host: string, main: boolean) {
    const site = strategies.find((site) => site.domains.includes(host));
    if (site || main) return site;
    return strategies.find((site) => site.iframe_src.includes(host));
}

export type PlaybackMessage = Extract<
    RuntimeMessage,
    { type: "INFO_UPDATE" | "TIME_UPDATE" | "STOPPED" }
>;
export function pollPage(
    currentDisabledSites: ReadonlySet<string>,
    sendPlaybackMessage: (message: PlaybackMessage) => void,
): void {
    const isMainFrame = window === window.top;
    const strategy = resolveSite(window.location.hostname, isMainFrame);
    if (!strategy) return;
    const siteKey = strategy.key;

    function stopOnce() {
        if (stoppedUrl === window.location.href) return;
        stoppedUrl = window.location.href;
        sendPlaybackMessage({ type: "STOPPED", siteKey });
    }

    // Shared embed hosts report progress for whichever main site owns the tab.
    if (isMainFrame && currentDisabledSites.has(siteKey)) {
        stopOnce();
        return;
    }

    if (isMainFrame) {
        const meta = strategy.getAnimeMetadata();
        const metadata: AnimeMetadata = {
            episodeKey: meta.episodeKey,
            anilistId: meta.anilistId,
            title: sanitizeString(meta.title, MAX_TITLE_LENGTH),
            episode: sanitizeString(meta.episode, MAX_EPISODE_LENGTH),
            episodeName: sanitizeString(
                meta.episodeName,
                MAX_EPISODE_NAME_LENGTH,
            ),
            coverUrl: sanitizeCoverUrl(meta.coverUrl),
        };

        if (!metadata.title || !metadata.episode) {
            stopOnce();
            return;
        }
        resetIdleState();
        const isPaused = document.querySelector("video")?.paused ?? true;
        sendPlaybackMessage({
            type: "INFO_UPDATE",
            siteKey,
            metadata,
            pageUrl: window.location.href,
            isPaused,
        });
    }

    if (!isMainFrame || !strategy.iframe_src.length || strategy.directVideo) {
        const stats = strategy.getProgressStats();
        const progress: ProgressStats = {
            currentMs: stats.currentMs ?? 0,
            durationMs: stats.durationMs ?? 0,
            isPaused: stats.isPaused ?? true,
        };

        const hasValidProgress =
            (progress.durationMs ?? 0) > 0 ||
            (progress.currentMs ?? 0) > 0 ||
            !progress.isPaused;
        if (hasValidProgress) {
            sendPlaybackMessage({
                type: "TIME_UPDATE",
                siteKey,
                progress,
            });
        }
    }
}
