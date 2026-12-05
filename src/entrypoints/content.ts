import type { ContentScriptContext } from "wxt/utils/content-script-context";
import { getContentScriptMatches, strategyByKey } from "@/domains/scraper";
import { guardSync } from "@/shared/errors";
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

const isMatch = (host: string, d: string) => host === d;
const isSubdomainMatch = (host: string, d: string) =>
    host === d || host.endsWith(`.${d}`);

const KAA_EPISODE_PATH_REGEX = /\/ep-(\d+(?:\.\d+)?)/;

const GRACE_PERIOD_MS = 30_000;
const pageLoadTime = Date.now();

let currentCheckInterval = 5;
let currentDisabledSites = new Set<string>();

let intervalId: number | null = null;
let wasTracking = false;

// Context reference for invalidation checks
let scriptCtx: ContentScriptContext | null = null;

// Active instance handover: keyed by Symbol to allow cleanup of previous instance
const CLEANUP_KEY = Symbol.for("anikehai.content.cleanup");

// Extension origin for filtering host-page errors
const EXTENSION_ORIGIN =
    typeof browser !== "undefined" ? browser.runtime.getURL("") : "";

function isExtensionFrame(filename?: string, stack?: string): boolean {
    const filenameMatch = Boolean(filename?.startsWith(EXTENSION_ORIGIN));
    const stackMatch = Boolean(stack?.includes(EXTENSION_ORIGIN));
    return filenameMatch || stackMatch;
}

function isContextValid(): boolean {
    return Boolean(
        scriptCtx &&
            !scriptCtx.isInvalid &&
            typeof browser !== "undefined" &&
            browser.runtime?.id,
    );
}

function isContextInvalidatedError(err: unknown): boolean {
    if (!err) return false;
    const message = err instanceof Error ? err.message : String(err);
    return message.includes("Extension context invalidated");
}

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

function sendInfoUpdate(
    siteKey: string,
    metadata: AnimeMetadata,
    pageUrl: string,
): void {
    if (!isContextValid()) return;
    try {
        browser.runtime
            .sendMessage({
                type: "INFO_UPDATE",
                siteKey,
                metadata,
                pageUrl,
            })
            .catch((err) => {
                if (!isContextInvalidatedError(err)) {
                    logger.warn("sendInfoUpdate failed:", err);
                }
            });
    } catch (err) {
        if (!isContextInvalidatedError(err)) {
            logger.warn("sendInfoUpdate failed:", err);
        }
    }
}

function sendTimeUpdate(siteKey: string, progress: ProgressStats): void {
    if (!isContextValid()) return;
    try {
        browser.runtime
            .sendMessage({
                type: "TIME_UPDATE",
                siteKey,
                progress,
            })
            .catch((err) => {
                if (!isContextInvalidatedError(err)) {
                    logger.warn("sendTimeUpdate failed:", err);
                }
            });
    } catch (err) {
        if (!isContextInvalidatedError(err)) {
            logger.warn("sendTimeUpdate failed:", err);
        }
    }
}

function sendStopped(siteKey: string): void {
    if (!isContextValid()) return;
    try {
        browser.runtime
            .sendMessage({
                type: "STOPPED",
                siteKey,
            })
            .catch((err) => {
                if (!isContextInvalidatedError(err)) {
                    logger.warn("sendStopped failed:", err);
                }
            });
    } catch (err) {
        if (!isContextInvalidatedError(err)) {
            logger.warn("sendStopped failed:", err);
        }
    }
}

async function scrapeAndSend(): Promise<void> {
    if (!isContextValid()) return;

    try {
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
                logger.log(
                    `[content] Site disabled, sending STOPPED: ${siteKey}`,
                );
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
    } catch (err) {
        if (!isContextInvalidatedError(err)) {
            logger.error("scrapeAndSend failed:", err);
        }
        // Stop interval on context invalidation to prevent further errors
        if (isContextInvalidatedError(err) || !isContextValid()) {
            if (intervalId) clearInterval(intervalId);
            intervalId = null;
        }
    }
}

function startInterval(): void {
    if (!isContextValid() || !scriptCtx) return;
    if (intervalId) clearInterval(intervalId);
    intervalId = scriptCtx.setInterval(() => {
        void scrapeAndSend();
    }, currentCheckInterval * 1000);
}

async function refreshSettings(): Promise<void> {
    if (!isContextValid()) return;

    try {
        currentCheckInterval = (await checkActivityInterval.getValue()) ?? 5;
        currentDisabledSites = new Set((await disabledSites.getValue()) ?? []);
        startInterval();
    } catch (err) {
        if (!isContextInvalidatedError(err) && isContextValid()) {
            logger.warn("refreshSettings failed:", err);
        }
        // Stop interval on context invalidation
        if (isContextInvalidatedError(err) || !isContextValid()) {
            if (intervalId) clearInterval(intervalId);
            intervalId = null;
        }
    }
}

async function handleLocationChange(): Promise<void> {
    if (!isContextValid()) return;

    try {
        await refreshSettings();
        await scrapeAndSend();
    } catch (err) {
        if (!isContextInvalidatedError(err)) {
            logger.error("handleLocationChange failed:", err);
        }
        if (isContextInvalidatedError(err) || !isContextValid()) {
            if (intervalId) clearInterval(intervalId);
            intervalId = null;
        }
    }
}

export default defineContentScript({
    matches: getContentScriptMatches(),
    allFrames: true,

    async main(ctx) {
        // Set logger entrypoint for breadcrumb tagging
        logger.setEntrypoint("content");

        // Active instance handover: tear down previous instance if any
        const windowRecord = window as unknown as Record<symbol, unknown>;
        const previousCleanup = windowRecord[CLEANUP_KEY];
        if (typeof previousCleanup === "function") {
            try {
                previousCleanup();
            } catch {
                // Ignore cleanup errors from previous instance
            }
        }

        scriptCtx = ctx;

        // Cleanup helper to tear down this instance
        const cleanup = (): void => {
            if (intervalId) clearInterval(intervalId);
            intervalId = null;
            try {
                // Unwatch may throw if context is already invalidated
                unwatchInterval();
            } catch {
                // Ignore
            }
            try {
                unwatchDisabled();
            } catch {
                // Ignore
            }
            scriptCtx = null;
            // Only delete if we're still the registered cleanup
            if (windowRecord[CLEANUP_KEY] === cleanup) {
                delete windowRecord[CLEANUP_KEY];
            }
        };

        // Register this instance's cleanup
        windowRecord[CLEANUP_KEY] = cleanup;

        ctx.addEventListener(window, "error", (event: ErrorEvent) => {
            if (isContextInvalidatedError(event.error)) {
                event.preventDefault();
                return;
            }
            // Only report errors originating from extension frames
            const errorStack =
                event.error instanceof Error ? event.error.stack : undefined;
            if (!isExtensionFrame(event.filename, errorStack)) {
                return;
            }
            guardSync(
                {
                    entrypoint: "content",
                    site: window.location.hostname,
                    action: "uncaught_error",
                },
                () => {
                    throw (
                        event.error ??
                        new Error(event.message ?? "Unknown error")
                    );
                },
            );
        });

        ctx.addEventListener(
            window,
            "unhandledrejection",
            (event: PromiseRejectionEvent) => {
                if (isContextInvalidatedError(event.reason)) {
                    event.preventDefault();
                    return;
                }
                // Only report rejections originating from extension frames
                const stack =
                    event.reason instanceof Error
                        ? event.reason.stack
                        : undefined;
                if (!isExtensionFrame(undefined, stack)) {
                    return;
                }
                guardSync(
                    {
                        entrypoint: "content",
                        site: window.location.hostname,
                        action: "unhandled_rejection",
                    },
                    () => {
                        throw event.reason instanceof Error
                            ? event.reason
                            : new Error(String(event.reason));
                    },
                );
            },
        );

        ctx.addEventListener(window, "wxt:locationchange", () => {
            void handleLocationChange();
        });

        let unwatchInterval = (): void => {};
        let unwatchDisabled = (): void => {};

        try {
            await refreshSettings();
            await scrapeAndSend();
        } catch (err) {
            if (!isContextInvalidatedError(err)) {
                logger.error("[content] Initialization failed:", err);
            }
            // Stop interval on context invalidation
            if (isContextInvalidatedError(err) || !isContextValid()) {
                if (intervalId) clearInterval(intervalId);
                intervalId = null;
            }
            cleanup();
            return;
        }

        unwatchInterval = checkActivityInterval.watch((newInterval) => {
            if (!isContextValid()) return;
            currentCheckInterval = newInterval ?? 5;
            startInterval();
        });

        unwatchDisabled = disabledSites.watch((newDisabled) => {
            if (!isContextValid()) return;
            currentDisabledSites = new Set(newDisabled ?? []);
            void handleLocationChange();
        });

        ctx.onInvalidated(() => {
            cleanup();
        });
    },
});
