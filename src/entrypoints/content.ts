import { getContentScriptMatches, strategyByKey } from "@/domains/scraper";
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
let wasTracking = false;

function resolveSiteKey(host: string): string | null {
    const customKey = currentCustomDomains[host];
    if (customKey && strategyByKey[customKey]) {
        return customKey;
    }

    for (const [domain, customSiteKey] of Object.entries(
        currentCustomDomains,
    )) {
        if (strategyByKey[customSiteKey] && isSubdomainMatch(host, domain)) {
            return customSiteKey;
        }
    }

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

function sendTimeUpdate(siteKey: string, progress: ProgressStats): void {
    browser.runtime
        .sendMessage({
            type: "TIME_UPDATE",
            siteKey,
            progress,
        })
        .catch((err) => logger.warn("sendTimeUpdate failed:", err));
}

function sendStopped(siteKey: string): void {
    browser.runtime
        .sendMessage({
            type: "STOPPED",
            siteKey,
        })
        .catch((err) => logger.warn("sendStopped failed:", err));
}

async function scrapeAndSend(): Promise<void> {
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

    if (!isMainFrame && !isVideoFrame && !isDirectVideoMainFrame) {
        return;
    }

    const siteDisabled = currentDisabledSites.has(siteKey);

    if (siteDisabled) {
        if (isMainFrame && wasTracking) {
            logger.log(`[content] Site disabled, sending STOPPED: ${siteKey}`);
            sendStopped(siteKey);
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
            wasTracking = false;
            return;
        }

        sendInfoUpdate(siteKey, metadata, window.location.href);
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
            sendTimeUpdate(siteKey, progress);
        }
    }
}

function startInterval(): void {
    if (intervalId) clearInterval(intervalId);
    intervalId = setInterval(() => {
        scrapeAndSend();
    }, currentCheckInterval * 1000);
}

async function refreshSettings(): Promise<void> {
    currentCheckInterval = (await checkActivityInterval.getValue()) ?? 5;
    currentDisabledSites = new Set((await disabledSites.getValue()) ?? []);
    currentCustomDomains = (await customDomains.getValue()) ?? {};
    startInterval();
}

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

        window.addEventListener("wxt:locationchange", handleLocationChange);

        await refreshSettings();

        await scrapeAndSend();

        const unwatchInterval = checkActivityInterval.watch((newInterval) => {
            currentCheckInterval = newInterval ?? 5;
            startInterval();
        });

        const unwatchDisabled = disabledSites.watch((newDisabled) => {
            currentDisabledSites = new Set(newDisabled ?? []);
            handleLocationChange();
        });

        const unwatchCustomDomains = customDomains.watch((newDomains) => {
            currentCustomDomains = newDomains ?? {};
            handleLocationChange();
        });

        ctx.onInvalidated(() => {
            if (intervalId) clearInterval(intervalId);
            unwatchInterval();
            unwatchDisabled();
            unwatchCustomDomains();
        });
    },
});
