import { strategies, strategyByKey } from "@/domains/scraper";
import { getContentScriptMatches } from "@/domains/scraper/matches";
import { logger } from "@/shared/logger";
import {
    MAX_EPISODE_LENGTH,
    MAX_EPISODE_NAME_LENGTH,
    MAX_TITLE_LENGTH,
    sanitizeCoverUrl,
    sanitizeString,
} from "@/shared/sanitize";
import { checkActivityInterval, disabledSites } from "@/shared/storage";
import type { AnimeMetadata, ProgressStats } from "@/shared/types";
import { captureError, initSentry } from "@/utils/sentry";

const isMatch = (host: string, d: string) => host === d;
const isSubdomainMatch = (host: string, d: string) =>
    host === d || host.endsWith(`.${d}`);

const KAA_EPISODE_PATH_REGEX = /\/ep-(\d+(?:\.\d+)?)/;

let hasSentValidUpdate = false;
const GRACE_PERIOD_MS = 30_000;
const pageLoadTime = Date.now();

/**
 * Video event listener management for iframe frames
 * Tracks the current video element and its event listeners
 */
let currentVideoElement: HTMLVideoElement | null = null;
let currentVideoSrc: string | null = null;
let videoEventCleanup: (() => void) | null = null;
let timeUpdateThrottleTimer: ReturnType<typeof setTimeout> | null = null;
const TIME_UPDATE_THROTTLE_MS = 1000; // Max 1 timeupdate per second

/**
 * Last sent state for change detection
 */
let lastSentMetadata: AnimeMetadata = {
    title: null,
    episode: null,
    episodeName: undefined,
    coverUrl: null,
};
let lastSentProgress: ProgressStats = {
    currentMs: 0,
    durationMs: 0,
    isPaused: true,
};

/**
 * Checks if metadata has changed since last send
 */
function hasMetadataChanged(metadata: AnimeMetadata): boolean {
    return (
        metadata.title !== lastSentMetadata.title ||
        metadata.episode !== lastSentMetadata.episode ||
        metadata.episodeName !== lastSentMetadata.episodeName ||
        metadata.coverUrl !== lastSentMetadata.coverUrl
    );
}

/**
 * Checks if progress has changed significantly since last send
 * Always sends on play/pause change, or if time drifted > 2s while playing,
 * or if duration changed (new video loaded)
 */
function hasProgressChanged(progress: ProgressStats): boolean {
    // Always send on play/pause state change
    if (progress.isPaused !== lastSentProgress.isPaused) {
        return true;
    }

    // If playing, send if time drifted more than 2 seconds
    if (!progress.isPaused && (progress.durationMs ?? 0) > 0) {
        const timeDrift = Math.abs(
            (progress.currentMs ?? 0) - (lastSentProgress.currentMs ?? 0),
        );
        if (timeDrift > 2000) {
            return true;
        }
    }

    // Send if duration changed significantly (new video loaded)
    if (
        Math.abs(
            (progress.durationMs ?? 0) - (lastSentProgress.durationMs ?? 0),
        ) > 1000
    ) {
        return true;
    }

    return false;
}

/**
 * Sends a full update to background with both metadata and progress
 */
function sendFullUpdate(
    siteKey: string,
    metadata: AnimeMetadata,
    progress: ProgressStats,
    isMainFrame: boolean,
    isVideoFrame: boolean,
): void {
    browser.runtime
        .sendMessage({
            type: "FULL_UPDATE",
            siteKey,
            metadata,
            progress,
            isMainFrame,
            isVideoFrame,
        })
        .catch((err) => logger.warn("sendFullUpdate failed:", err));

    // Update last sent values
    lastSentMetadata = { ...metadata };
    lastSentProgress = { ...progress };
    hasSentValidUpdate = true;
}

/**
 * Sets up video event listeners for the given video element
 * Sends FULL_UPDATE on loadedmetadata, play, pause, durationchange, and throttled timeupdate
 */
function setupVideoEventListeners(
    video: HTMLVideoElement,
    siteKey: string | null,
    metadata: AnimeMetadata,
    isMainFrame: boolean,
    isVideoFrame: boolean,
): void {
    // Clean up any existing listeners
    if (videoEventCleanup) {
        videoEventCleanup();
        videoEventCleanup = null;
    }
    if (timeUpdateThrottleTimer) {
        clearTimeout(timeUpdateThrottleTimer);
        timeUpdateThrottleTimer = null;
    }

    currentVideoElement = video;
    currentVideoSrc = video.currentSrc || video.src;

    const sendVideoUpdate = () => {
        // Use the iframe strategy's getProgressStats which will find this video
        const iframeStrategy = strategies.find((stg) =>
            stg.iframe_src.some((src) =>
                isSubdomainMatch(window.location.hostname, src),
            ),
        );
        if (iframeStrategy && siteKey) {
            const stats = iframeStrategy.getProgressStats();
            if (hasProgressChanged(stats)) {
                sendFullUpdate(
                    siteKey,
                    metadata,
                    stats,
                    isMainFrame,
                    isVideoFrame,
                );
            }
        }
    };

    // Throttled timeupdate handler - only sends if progress changed significantly
    const handleTimeUpdate = () => {
        if (timeUpdateThrottleTimer) return;
        timeUpdateThrottleTimer = setTimeout(() => {
            timeUpdateThrottleTimer = null;
            sendVideoUpdate();
        }, TIME_UPDATE_THROTTLE_MS);
    };

    const handlePlay = () => {
        sendVideoUpdate();
    };

    const handlePause = () => {
        sendVideoUpdate();
    };

    const handleLoadedMetadata = () => {
        // Video metadata loaded - duration is now available
        sendVideoUpdate();
    };

    const handleCanPlay = () => {
        // Video can start playing
        sendVideoUpdate();
    };

    const handleDurationChange = () => {
        // Duration changed (new video loaded via MSE or src change)
        sendVideoUpdate();
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);
    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("canplay", handleCanPlay);
    video.addEventListener("durationchange", handleDurationChange);

    // Store cleanup function
    videoEventCleanup = () => {
        video.removeEventListener("timeupdate", handleTimeUpdate);
        video.removeEventListener("play", handlePlay);
        video.removeEventListener("pause", handlePause);
        video.removeEventListener("loadedmetadata", handleLoadedMetadata);
        video.removeEventListener("canplay", handleCanPlay);
        video.removeEventListener("durationchange", handleDurationChange);
        if (timeUpdateThrottleTimer) {
            clearTimeout(timeUpdateThrottleTimer);
            timeUpdateThrottleTimer = null;
        }
    };
}

/**
 * Finds the main video element in the document and sets up event listeners
 * Re-sets up listeners if video src has changed (episode change)
 */
function setupVideoElementListeners(
    siteKey: string | null,
    metadata: AnimeMetadata,
    isMainFrame: boolean,
    isVideoFrame: boolean,
): void {
    // Find the video element - prefer the one that's playing or has valid duration
    const videos = document.querySelectorAll("video");
    let bestVideo: HTMLVideoElement | null = null;
    let maxArea = -1;

    for (const video of videos) {
        // Check if this is the same video element we're already tracking
        const isSameElement = video === currentVideoElement;
        const videoSrc = video.currentSrc || video.src;
        const srcChanged = isSameElement && videoSrc !== currentVideoSrc;

        // If same element and src hasn't changed, keep existing listeners
        if (isSameElement && !srcChanged) {
            return; // Already set up with same src
        }

        // Prefer playing videos with valid duration
        if (!video.paused && !video.ended && Number.isFinite(video.duration)) {
            bestVideo = video;
            break;
        }

        const rect = video.getBoundingClientRect();
        const area = rect.width * rect.height;
        if (area > maxArea) {
            maxArea = area;
            bestVideo = video;
        }
    }

    if (bestVideo) {
        setupVideoEventListeners(
            bestVideo,
            siteKey,
            metadata,
            isMainFrame,
            isVideoFrame,
        );
    }
}

/**
 * Debounced MutationObserver for SPA navigation detection
 */
let mutationObserver: MutationObserver | null = null;
let mutationDebounceTimer: ReturnType<typeof setTimeout> | null = null;
const MUTATION_DEBOUNCE_MS = 300;

function setupMutationObserver() {
    if (mutationObserver) return;

    mutationObserver = new MutationObserver(() => {
        if (mutationDebounceTimer) clearTimeout(mutationDebounceTimer);
        mutationDebounceTimer = setTimeout(() => {
            handleLocationChange();
        }, MUTATION_DEBOUNCE_MS);
    });

    mutationObserver.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["src", "href", "data-src"],
    });
}

function cleanupMutationObserver() {
    if (mutationObserver) {
        mutationObserver.disconnect();
        mutationObserver = null;
    }
    if (mutationDebounceTimer) {
        clearTimeout(mutationDebounceTimer);
        mutationDebounceTimer = null;
    }
}

async function getDisabledSites(): Promise<Set<string>> {
    const disabled = await disabledSites.getValue();
    return new Set(disabled);
}

async function getCheckInterval(): Promise<number> {
    const interval = await checkActivityInterval.getValue();
    return interval ?? 5; // Default 5 seconds
}

let currentCheckInterval = 5;
let currentDisabledSites = new Set<string>();

async function refreshSettings() {
    currentCheckInterval = await getCheckInterval();
    currentDisabledSites = await getDisabledSites();
}

/**
 * Finds the site key for a given hostname
 */
function findSiteKey(host: string): string | null {
    // Check main frame strategies
    for (const [key, strategy] of Object.entries(strategyByKey)) {
        if (strategy.domains.some((domain) => isMatch(host, domain))) {
            return key;
        }
    }
    // Check iframe strategies
    for (const [key, strategy] of Object.entries(strategyByKey)) {
        if (strategy.iframe_src?.some((src) => isSubdomainMatch(host, src))) {
            return key;
        }
    }
    return null;
}

/**
 * Scrapes metadata and progress, sends FULL_UPDATE if changed
 */
async function scrapeAndSend(
    metaStrategy: (typeof strategies)[0] | null,
    iframeStrategy: (typeof strategies)[0] | null,
    siteKey: string | null,
    isMainFrame: boolean,
    isVideoFrame: boolean,
    inGracePeriod: boolean,
): Promise<void> {
    if (!siteKey) return;

    const metadata: AnimeMetadata = {
        title: null,
        episode: null,
        episodeName: undefined,
        coverUrl: null,
    };
    const progress: ProgressStats = {
        currentMs: 0,
        durationMs: 0,
        isPaused: true,
    };

    if (isMainFrame && metaStrategy) {
        const meta = metaStrategy.getAnimeMetadata();
        metadata.title = sanitizeString(meta.title, MAX_TITLE_LENGTH);
        metadata.episode = sanitizeString(meta.episode, MAX_EPISODE_LENGTH);
        metadata.episodeName = sanitizeString(
            meta.episodeName,
            MAX_EPISODE_NAME_LENGTH,
        );
        metadata.coverUrl = sanitizeCoverUrl(meta.coverUrl);
    }

    if (isVideoFrame && iframeStrategy) {
        const stats = iframeStrategy.getProgressStats();
        progress.currentMs = stats.currentMs ?? 0;
        progress.durationMs = stats.durationMs ?? 0;
        progress.isPaused = stats.isPaused ?? true;
    } else if (
        isMainFrame &&
        metaStrategy &&
        metaStrategy.iframe_src.length === 0
    ) {
        // Main frame with no iframe - get progress from main frame
        const stats = metaStrategy.getProgressStats();
        progress.currentMs = stats.currentMs ?? 0;
        progress.durationMs = stats.durationMs ?? 0;
        progress.isPaused = stats.isPaused ?? true;
    }

    const hasValidMetadata = metadata.title && metadata.episode;

    // Handle no valid metadata (stopped/navigated away)
    if (!hasValidMetadata) {
        if (inGracePeriod) {
            logger.log("[kaa] Grace period: skipping STOPPED");
            return;
        }
        if (hasSentValidUpdate) {
            // Send STOPPED by sending empty metadata
            browser.runtime
                .sendMessage({
                    type: "FULL_UPDATE",
                    siteKey,
                    metadata: {
                        title: null,
                        episode: null,
                        episodeName: undefined,
                        coverUrl: null,
                    },
                    progress: {
                        currentMs: 0,
                        durationMs: 0,
                        isPaused: true,
                    },
                    isMainFrame,
                    isVideoFrame,
                })
                .catch((err) => logger.warn("sendFullUpdate failed:", err));
            hasSentValidUpdate = false;
            lastSentMetadata = {
                title: null,
                episode: null,
                episodeName: undefined,
                coverUrl: null,
            };
            lastSentProgress = { currentMs: 0, durationMs: 0, isPaused: true };
        }
        return;
    }

    // Check if anything changed
    const metadataChanged = hasMetadataChanged(metadata);
    const progressChanged = hasProgressChanged(progress);

    if (metadataChanged || progressChanged || !hasSentValidUpdate) {
        sendFullUpdate(siteKey, metadata, progress, isMainFrame, isVideoFrame);
    }

    // Set up video event listeners for iframe frames
    if (isVideoFrame) {
        setupVideoElementListeners(
            siteKey,
            metadata,
            isMainFrame,
            isVideoFrame,
        );
    }
}

async function handleLocationChange() {
    // Refresh settings on navigation
    await refreshSettings();

    const host = window.location.hostname;

    // Check if site is disabled
    if (currentDisabledSites.has(host)) {
        logger.log(`[content] Site disabled: ${host}`);
        return;
    }

    // Find strategies
    const metaStrategy =
        strategies.find((stg) =>
            stg.domains.some((domain) => isMatch(host, domain)),
        ) ?? null;

    const iframeStrategy =
        strategies.find((stg) =>
            stg.iframe_src.some((src) => isSubdomainMatch(host, src)),
        ) ?? null;

    // If no strategy matches, do nothing
    if (!metaStrategy && !iframeStrategy) return;

    // Set frame authorities
    const isIframe = window !== window.top;
    const isMainFrame: boolean = !isIframe && !!metaStrategy;
    const isVideoFrame: boolean = isIframe && !!iframeStrategy;

    // Handle Kaa.lt grace period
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

    // Determine site key
    const siteKey = findSiteKey(host);

    // Scrape and send update
    await scrapeAndSend(
        metaStrategy,
        iframeStrategy,
        siteKey,
        isMainFrame,
        isVideoFrame,
        inGracePeriod,
    );
}

export default defineContentScript({
    matches: getContentScriptMatches(),
    allFrames: true,

    async main(ctx) {
        initSentry("content");

        window.addEventListener("error", (event) => {
            captureError(
                event.error ?? new Error(event.message ?? "Unknown error"),
                {
                    entrypoint: "content",
                    action: "uncaught_error",
                    site: window.location.hostname,
                },
            );
        });

        window.addEventListener("unhandledrejection", (event) => {
            captureError(event.reason, {
                entrypoint: "content",
                action: "unhandled_rejection",
                site: window.location.hostname,
            });
        });

        // Listen to WXT location change for SPA navigation
        window.addEventListener("wxt:locationchange", handleLocationChange);

        // Set up MutationObserver for SPA navigation detection
        setupMutationObserver();

        // Initial settings load
        await refreshSettings();

        // Initial location handling
        await handleLocationChange();

        // Set up interval for periodic updates (fallback - much less frequent)
        let intervalId: ReturnType<typeof setInterval> | null = null;

        const startInterval = () => {
            if (intervalId) clearInterval(intervalId);
            // Use longer interval as fallback (30s) since we have event-driven updates
            intervalId = setInterval(
                () => {
                    handleLocationChange();
                },
                Math.max(currentCheckInterval * 1000, 30_000),
            );
        };

        startInterval();

        // Watch for interval changes
        const unwatchInterval = checkActivityInterval.watch((newInterval) => {
            currentCheckInterval = newInterval ?? 5;
            startInterval();
        });

        // Watch for disabled sites changes
        const unwatchDisabled = disabledSites.watch((newDisabled) => {
            currentDisabledSites = new Set(newDisabled ?? []);
            // Re-check current location if it's now disabled
            handleLocationChange();
        });

        // Cleanup on unmount
        ctx.onInvalidated(() => {
            cleanupMutationObserver();
            if (videoEventCleanup) {
                videoEventCleanup();
                videoEventCleanup = null;
            }
            if (timeUpdateThrottleTimer) {
                clearTimeout(timeUpdateThrottleTimer);
                timeUpdateThrottleTimer = null;
            }
            currentVideoElement = null;
            if (intervalId) clearInterval(intervalId);
            unwatchInterval();
            unwatchDisabled();
        });
    },
});
