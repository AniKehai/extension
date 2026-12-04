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
import type { ProgressStats } from "@/shared/types";
import { captureError, initSentry } from "@/utils/sentry";

const isMatch = (host: string, d: string) => host === d;
const isSubdomainMatch = (host: string, d: string) =>
    host === d || host.endsWith(`.${d}`);

const KAA_EPISODE_PATH_REGEX = /\/ep-(\d+(?:\.\d+)?)/;

let hasSentValidInfoUpdate = false;
const GRACE_PERIOD_MS = 30_000;
const pageLoadTime = Date.now();

const coordinationChannel = new BroadcastChannel(
    "anikehai-presence-coordination",
);
let _isTimeAuthority = false;
let _isMetadataAuthority = false;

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
 * Sets up video event listeners for the given video element
 * Sends TIME_UPDATE on loadedmetadata, play, pause, durationchange, and throttled timeupdate
 */
function setupVideoEventListeners(
    video: HTMLVideoElement,
    siteKey: string | null,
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

    const sendVideoTimeUpdate = () => {
        // Use the iframe strategy's getProgressStats which will find this video
        const iframeStrategy = strategies.find((stg) =>
            stg.iframe_src.some((src) =>
                isSubdomainMatch(window.location.hostname, src),
            ),
        );
        if (iframeStrategy) {
            const stats = iframeStrategy.getProgressStats();
            sendTimeUpdate(stats);
            // Also send heartbeat with progress
            if (siteKey) {
                sendHeartbeat(
                    siteKey,
                    {
                        title: null,
                        episode: null,
                        episodeName: undefined,
                        coverUrl: "",
                    },
                    stats,
                    false,
                ).catch((err) =>
                    logger.warn("sendHeartbeat from video event failed:", err),
                );
            }
        }
    };

    // Throttled timeupdate handler
    const handleTimeUpdate = () => {
        if (timeUpdateThrottleTimer) return;
        timeUpdateThrottleTimer = setTimeout(() => {
            timeUpdateThrottleTimer = null;
            sendVideoTimeUpdate();
        }, TIME_UPDATE_THROTTLE_MS);
    };

    const handlePlay = () => {
        sendVideoTimeUpdate();
    };

    const handlePause = () => {
        sendVideoTimeUpdate();
    };

    const handleLoadedMetadata = () => {
        // Video metadata loaded - duration is now available
        sendVideoTimeUpdate();
    };

    const handleCanPlay = () => {
        // Video can start playing
        sendVideoTimeUpdate();
    };

    const handleDurationChange = () => {
        // Duration changed (new video loaded via MSE or src change)
        sendVideoTimeUpdate();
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
function setupVideoElementListeners(siteKey: string | null): void {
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
        setupVideoEventListeners(bestVideo, siteKey);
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
            // Trigger a re-check by sending a location change event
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
 * Checks if the current window is focused
 */
function isWindowFocused(): boolean {
    return document.hasFocus();
}

/**
 * Checks if the video is in Picture-in-Picture mode
 */
function isInPiPMode(): boolean {
    // Check if any video element is in PiP mode
    const videos = document.querySelectorAll("video");
    for (const video of videos) {
        if (video === document.pictureInPictureElement) {
            return true;
        }
    }
    return false;
}

/**
 * Sends a heartbeat to the background for lease management
 */
async function sendHeartbeat(
    siteKey: string,
    metadata: {
        title: string | null;
        episode: string | null;
        episodeName: string | null | undefined;
        coverUrl: string;
    },
    progress: ProgressStats,
    isMainFrame: boolean,
) {
    // Note: In content scripts, we don't have direct access to tabId
    // The background will use sender.tab.id from the message

    const currentMs = progress.currentMs ?? 0;
    const durationMs = progress.durationMs ?? 0;
    const isPaused = progress.isPaused ?? false;

    browser.runtime
        .sendMessage({
            type: "HEARTBEAT",
            siteKey,
            isPlaying: !isPaused,
            isAudible: !isPaused && durationMs > 0,
            isFocusedWindow: isWindowFocused() && isMainFrame,
            isPip: isInPiPMode(),
            title: metadata.title,
            episode: metadata.episode,
            episodeName: metadata.episodeName,
            coverUrl: metadata.coverUrl,
            currentMs,
            durationMs,
            isPaused,
        })
        .catch((err) => logger.warn("sendHeartbeat failed:", err));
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
    const metaStrategy = strategies.find((stg) =>
        stg.domains.some((domain) => isMatch(host, domain)),
    );

    const iframeStrategy = strategies.find((stg) =>
        stg.iframe_src.some((src) => isSubdomainMatch(host, src)),
    );

    // If no strategy matches, do nothing
    if (!metaStrategy && !iframeStrategy) return;

    // Set frame authorities
    const isIframe = window !== window.top;
    const isMainFrame: boolean = !isIframe && !!metaStrategy;
    const isVideoFrame: boolean = isIframe && !!iframeStrategy;

    if (isVideoFrame) {
        _isTimeAuthority = true;
    } else if (isMainFrame) {
        _isMetadataAuthority = true;
    }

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

    // If video frame, just send time updates + heartbeat
    if (iframeStrategy) {
        const stats = iframeStrategy.getProgressStats();

        // Send heartbeat FIRST to register with lease manager
        if (siteKey) {
            await sendHeartbeat(
                siteKey,
                {
                    title: null,
                    episode: null,
                    episodeName: undefined,
                    coverUrl: "",
                },
                stats,
                false,
            );
        }

        sendTimeUpdate(stats);

        // Set up video event listeners for immediate updates on play/pause/loaded
        setupVideoElementListeners(siteKey);
        return;
    }

    // Main frame: send metadata + time updates if no iframe
    if (isMainFrame && metaStrategy) {
        await sendMetadataUpdate(metaStrategy, inGracePeriod, siteKey);
    }
}

function sendTimeUpdate(stats: {
    currentMs: number | null | undefined;
    durationMs: number | null | undefined;
    isPaused: boolean | null | undefined;
}) {
    browser.runtime
        .sendMessage({
            type: "TIME_UPDATE",
            currentMs: stats.currentMs ?? 0,
            durationMs: stats.durationMs ?? 0,
            isPaused: stats.isPaused ?? true,
        })
        .catch((err) => logger.warn("sendMessage failed:", err));

    coordinationChannel.postMessage({ type: "TIME_UPDATE_SENT" });
}

async function sendMetadataUpdate(
    metaStrategy: (typeof strategies)[0],
    inGracePeriod: boolean,
    siteKey: string | null,
) {
    const meta = metaStrategy.getAnimeMetadata();

    const title = sanitizeString(meta.title, MAX_TITLE_LENGTH);
    const episode = sanitizeString(meta.episode, MAX_EPISODE_LENGTH);
    const episodeName = sanitizeString(
        meta.episodeName,
        MAX_EPISODE_NAME_LENGTH,
    );
    const coverUrl = sanitizeCoverUrl(meta.coverUrl);

    const hasValidMetadata = title && episode;

    if (!hasValidMetadata) {
        if (inGracePeriod) {
            logger.log("[kaa] Grace period: skipping STOPPED");
            return;
        }
        if (hasSentValidInfoUpdate) {
            browser.runtime
                .sendMessage({ type: "STOPPED" })
                .catch((err) => logger.warn("sendMessage failed:", err));
        }
        return;
    }

    hasSentValidInfoUpdate = true;

    // Send heartbeat FIRST to register with lease manager
    if (siteKey) {
        await sendHeartbeat(
            siteKey,
            {
                title,
                episode,
                episodeName: episodeName || null,
                coverUrl,
            },
            {
                currentMs: 0,
                durationMs: 0,
                isPaused: false,
            },
            true,
        );
    }

    browser.runtime
        .sendMessage({
            type: "INFO_UPDATE",
            title,
            episode,
            episodeName: episodeName || null,
            coverUrl,
        })
        .catch((err) => logger.warn("sendMessage failed:", err));

    coordinationChannel.postMessage({ type: "INFO_UPDATE_SENT" });

    // If no iframe sources, also send time updates from main frame
    if (metaStrategy.iframe_src.length === 0) {
        const stats = metaStrategy.getProgressStats();
        sendTimeUpdate(stats);

        // Also send heartbeat with progress
        if (siteKey) {
            await sendHeartbeat(
                siteKey,
                {
                    title,
                    episode,
                    episodeName: episodeName || null,
                    coverUrl,
                },
                stats,
                true,
            );
        }
    }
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

        // Set up interval for periodic updates (using reactive interval)
        let intervalId: ReturnType<typeof setInterval> | null = null;

        const startInterval = () => {
            if (intervalId) clearInterval(intervalId);
            intervalId = setInterval(() => {
                handleLocationChange();
            }, currentCheckInterval * 1000);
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
            coordinationChannel.close();

            // Unregister this tab from lease manager
            browser.runtime
                .sendMessage({ type: "UNREGISTER_TAB" })
                .catch(() => {}); // Ignore errors on unload
        });

        // Handle BroadcastChannel messages for coordination
        coordinationChannel.onmessage = (event) => {
            const message = event.data as { type: string };
            if (message.type === "INFO_UPDATE_SENT") {
                _isMetadataAuthority = false;
            } else if (message.type === "TIME_UPDATE_SENT") {
                _isTimeAuthority = false;
            }
        };
    },
});
