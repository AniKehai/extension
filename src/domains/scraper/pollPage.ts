import { strategyByKey } from "@/domains/scraper";
import { logger } from "@/shared/logger";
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

const isMatch = (host: string, d: string) => host === d;
const isSubdomainMatch = (host: string, d: string) =>
    host === d || host.endsWith(`.${d}`);

const KAA_EPISODE_PATH_REGEX = /\/ep-(\d+(?:\.\d+)?)/;

const GRACE_PERIOD_MS = 30_000;
const pageLoadTime = Date.now();

let wasTracking = false;
function resolveSiteKey(host: string): string | null {
    for (const [key, strategy] of Object.entries(strategyByKey)) {
        if (strategy.domains.some((domain) => isMatch(host, domain))) {
            return key;
        }
    }
    for (const [key, strategy] of Object.entries(strategyByKey)) {
        if (strategy.iframe_src?.some((src) => isSubdomainMatch(host, src))) {
            return key;
        }
    }
    return null;
}

export type PlaybackMessage = Extract<
    RuntimeMessage,
    { type: "INFO_UPDATE" | "TIME_UPDATE" | "STOPPED" }
>;
export function pollPage(
    currentDisabledSites: ReadonlySet<string>,
    sendPlaybackMessage: (message: PlaybackMessage) => void,
): void {
    const host = window.location.hostname;

    const siteKey = resolveSiteKey(host);
    if (!siteKey) return;

    const strategy = strategyByKey[siteKey];
    if (!strategy) return;

    const isIframe = window !== window.top;
    const isMainFrame: boolean = !isIframe;
    const isVideoFrame: boolean = isIframe;
    const isDirectVideoMainFrame: boolean =
        isMainFrame && strategy.iframe_src.length === 0;

    // Only enforce disabled sites check for main frames.
    // Video frames (iframes) may share embed hosts (megaplay.buzz, mfw09.org, etc.)
    // across multiple sites, so disabling one site should not stop TIME_UPDATE
    // scraping on other enabled sites using the same embed host.
    const siteDisabled = isMainFrame && currentDisabledSites.has(siteKey);

    if (siteDisabled) {
        if (isMainFrame && wasTracking) {
            logger.log(`[content] Site disabled, sending STOPPED: ${siteKey}`);
            sendPlaybackMessage({ type: "STOPPED", siteKey });
            wasTracking = false;
        }
        return;
    }

    const isKaaLtEpisodePage =
        isMainFrame &&
        host === "kaa.lt" &&
        KAA_EPISODE_PATH_REGEX.test(window.location.pathname) &&
        !!(
            document.querySelector(".v-card__title") ||
            document.querySelector(".v-image__image") ||
            document.querySelector(".episode-list-item")
        );

    const now = Date.now();
    const inGracePeriod: boolean =
        isKaaLtEpisodePage && now - pageLoadTime < GRACE_PERIOD_MS;

    if (isMainFrame) {
        const meta = strategy.getAnimeMetadata();
        const metadata: AnimeMetadata = {
            anilistId: meta.anilistId,
            title: sanitizeString(meta.title, MAX_TITLE_LENGTH),
            episode: sanitizeString(meta.episode, MAX_EPISODE_LENGTH),
            episodeName: sanitizeString(
                meta.episodeName,
                MAX_EPISODE_NAME_LENGTH,
            ),
            coverUrl: sanitizeCoverUrl(meta.coverUrl),
        };

        const hasValidMetadata = metadata.title && metadata.episode;

        if (!hasValidMetadata) {
            if (inGracePeriod) {
                logger.log("[kaa] Grace period: skipping STOPPED");
                return;
            }
            sendPlaybackMessage({ type: "STOPPED", siteKey });
            wasTracking = false;
            return;
        }

        // Capture isPaused from video player for main frame
        const isPaused = document.querySelector("video")?.paused ?? true;
        sendPlaybackMessage({
            type: "INFO_UPDATE",
            siteKey,
            metadata,
            pageUrl: window.location.href,
            isPaused,
        });
        wasTracking = true;
    }

    if (isVideoFrame || isDirectVideoMainFrame) {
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
