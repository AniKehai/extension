import type { ContentScriptContext } from "wxt/utils/content-script-context";
import { getContentScriptMatches } from "@/domains/scraper";
import { type PlaybackMessage, pollPage } from "@/domains/scraper/pollPage";
import { logger } from "@/shared/logger";
import { checkActivityInterval, disabledSites } from "@/shared/storage";

let currentCheckInterval = 5;
let currentDisabledSites = new Set<string>();

let intervalId: number | null = null;

// Context reference for invalidation checks
let scriptCtx: ContentScriptContext | null = null;

// Active instance handover: keyed by Symbol to allow cleanup of previous instance
const CLEANUP_KEY = Symbol.for("anikehai.content.cleanup");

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

async function sendPlaybackMessage(message: PlaybackMessage): Promise<void> {
    if (!isContextValid()) return;
    try {
        await browser.runtime.sendMessage({
            ...message,
            sampledAt: Date.now(),
        });
    } catch (error) {
        if (!isContextInvalidatedError(error)) logger.warn(message.type, error);
    }
}

async function scrapeAndSend(): Promise<void> {
    if (!isContextValid()) return;

    try {
        pollPage(currentDisabledSites, sendPlaybackMessage);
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

        if (window === window.top)
            ctx.addEventListener(window, "online", () => {
                if (isContextValid())
                    void browser.runtime
                        .sendMessage({ type: "NETWORK_RESTORED" })
                        .catch(() => {});
            });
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
