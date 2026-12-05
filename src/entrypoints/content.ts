import { type strategies, strategyByKey } from "@/domains/scraper";
import { getContentScriptMatches } from "@/domains/scraper/matches";
import { logger } from "@/shared/logger";
import {
    MAX_EPISODE_LENGTH,
    MAX_EPISODE_NAME_LENGTH,
    MAX_TITLE_LENGTH,
    sanitizeCoverUrl,
    sanitizeString,
} from "@/shared/sanitize";
import {
    checkActivityInterval,
    customDomains,
    disabledSites,
} from "@/shared/storage";
import type { AnimeMetadata, ProgressStats } from "@/shared/types";
import { captureError, initSentry } from "@/utils/sentry";

const isMatch = (host: string, d: string) => host === d;
const isSubdomainMatch = (host: string, d: string) =>
    host === d || host.endsWith(`.${d}`);

const KAA_EPISODE_PATH_REGEX = /\/ep-(\d+(?:\.\d+)?)/;

const GRACE_PERIOD_MS = 30_000;
const pageLoadTime = Date.now();

let currentCheckInterval = 5;
let currentDisabledSites = new Set<string>();
let currentCustomDomains: Record<string, string> = {};

let intervalId: ReturnType<typeof setInterval> | null = null;

/**
 * Resolves site key using built-in strategies and custom domains
 */
function resolveSiteKey(host: string): string | null {
    // Check custom domains first
    const customKey = currentCustomDomains[host];
    if (customKey && strategyByKey[customKey]) {
        return customKey;
    }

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
 * Finds the meta strategy and iframe strategy for a given site key
 */
function findStrategies(siteKey: string | null): {
    metaStrategy: (typeof strategies)[0] | null;
    iframeStrategy: (typeof strategies)[0] | null;
} {
    if (!siteKey) return { metaStrategy: null, iframeStrategy: null };
    return {
        metaStrategy: strategyByKey[siteKey] ?? null,
        iframeStrategy: strategyByKey[siteKey] ?? null,
    };
}

/**
 * Sends INFO_UPDATE from main frame
 */
function sendInfoUpdate(
    siteKey: string,
    metadata: AnimeMetadata,
    pageUrl: string,
): void {
    browser.runtime
        .sendMessage({
            type: "INFO_UPDATE",
            siteKey,
            metadata,
            pageUrl,
        })
        .catch((err) => logger.warn("sendInfoUpdate failed:", err));
}

/**
 * Sends TIME_UPDATE from video frame or direct-video main frame
 */
function sendTimeUpdate(siteKey: string, progress: ProgressStats): void {
    browser.runtime
        .sendMessage({
            type: "TIME_UPDATE",
            siteKey,
            progress,
        })
        .catch((err) => logger.warn("sendTimeUpdate failed:", err));
}

/**
 * Sends STOPPED from main frame
 */
function sendStopped(siteKey: string): void {
    browser.runtime
        .sendMessage({
            type: "STOPPED",
            siteKey,
        })
        .catch((err) => logger.warn("sendStopped failed:", err));
}

/**
 * Main scraping and sending logic - runs on interval and on demand
 */
async function scrapeAndSend(): Promise<void> {
    const host = window.location.hostname;

    // Check if site is disabled (by siteKey)
    const siteKey = resolveSiteKey(host);
    if (!siteKey) return;
    if (currentDisabledSites.has(siteKey)) {
        logger.log(`[content] Site disabled: ${siteKey}`);
        return;
    }

    const { metaStrategy, iframeStrategy } = findStrategies(siteKey);

    // Set frame authorities
    const isIframe = window !== window.top;
    const isMainFrame: boolean = !isIframe && !!metaStrategy;
    const isVideoFrame: boolean = isIframe && !!iframeStrategy;
    const isDirectVideoMainFrame: boolean =
        isMainFrame && !!metaStrategy && metaStrategy.iframe_src.length === 0;

    // If neither main frame nor video frame has authority, do nothing
    if (!isMainFrame && !isVideoFrame && !isDirectVideoMainFrame) {
        return;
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

    // Main frame: scrape metadata and send INFO_UPDATE
    if (isMainFrame && metaStrategy) {
        const meta = metaStrategy.getAnimeMetadata();
        const metadata: AnimeMetadata = {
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
            sendStopped(siteKey);
            return;
        }

        sendInfoUpdate(siteKey, metadata, window.location.href);
    }

    // Video frame OR direct-video main frame: scrape progress and send TIME_UPDATE
    if (
        (isVideoFrame && iframeStrategy) ||
        (isDirectVideoMainFrame && metaStrategy)
    ) {
        const strategy = isVideoFrame ? iframeStrategy : metaStrategy;
        if (!strategy) return;
        const stats = strategy.getProgressStats();
        const progress: ProgressStats = {
            currentMs: stats.currentMs ?? 0,
            durationMs: stats.durationMs ?? 0,
            isPaused: stats.isPaused ?? true,
        };

        // Only send if we have valid video stats (duration > 0 or playing)
        const hasValidProgress =
            (progress.durationMs ?? 0) > 0 ||
            (progress.currentMs ?? 0) > 0 ||
            !progress.isPaused;
        if (hasValidProgress) {
            sendTimeUpdate(siteKey, progress);
        }
    }
}

/**
 * Starts the polling interval based on currentCheckInterval
 */
function startInterval(): void {
    if (intervalId) clearInterval(intervalId);
    intervalId = setInterval(() => {
        scrapeAndSend();
    }, currentCheckInterval * 1000);
}

/**
 * Refreshes settings from storage
 */
async function refreshSettings(): Promise<void> {
    currentCheckInterval = (await checkActivityInterval.getValue()) ?? 5;
    currentDisabledSites = new Set((await disabledSites.getValue()) ?? []);
    currentCustomDomains = (await customDomains.getValue()) ?? {};
    startInterval();
}

/**
 * Handles location change (SPA navigation)
 */
async function handleLocationChange(): Promise<void> {
    await refreshSettings();
    await scrapeAndSend();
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

        // Initial settings load
        await refreshSettings();

        // Initial location handling
        await scrapeAndSend();

        // Watch for interval changes
        const unwatchInterval = checkActivityInterval.watch((newInterval) => {
            currentCheckInterval = newInterval ?? 5;
            startInterval();
        });

        // Watch for disabled sites changes
        const unwatchDisabled = disabledSites.watch((newDisabled) => {
            currentDisabledSites = new Set(newDisabled ?? []);
            handleLocationChange();
        });

        // Watch for custom domains changes
        const unwatchCustomDomains = customDomains.watch((newDomains) => {
            currentCustomDomains = newDomains ?? {};
            handleLocationChange();
        });

        // Cleanup on unmount
        ctx.onInvalidated(() => {
            if (intervalId) clearInterval(intervalId);
            unwatchInterval();
            unwatchDisabled();
            unwatchCustomDomains();
        });
    },
});
