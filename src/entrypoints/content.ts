import type { ContentScriptContext } from "wxt/utils/content-script-context";
import { getContentScriptMatches, STRATEGIES } from "@/scraper";
import {
    type PlaybackMessage,
    pollPage,
    resetIdleState,
} from "@/scraper/pollPage";

// Initialize the site strategies before installing the content logger.

import { logger } from "@/lib/logger";
import { CHECK_ACTIVITY_INTERVAL } from "@/lib/utils";

let stopObserving: (() => void) | undefined;
let settingsRevision = 0;
let playbackSession: string | null = null;

let currentCheckInterval = CHECK_ACTIVITY_INTERVAL;
let currentDisabledSites = new Set<string>();

let intervalId: number | null = null;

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
    if (!isContextValid() || !playbackSession) return;
    try {
        const result = await browser.runtime.sendMessage({
            ...message,
            playbackSession,
            sampledAt: Date.now(),
        });
        if (message.type === "STOPPED" && !result?.success) resetIdleState();
    } catch (error) {
        if (message.type === "STOPPED") resetIdleState();
        if (!isContextInvalidatedError(error)) logger.warn(message.type, error);
    }
}

async function scrapeAndSend(): Promise<void> {
    if (!isContextValid() || !playbackSession) return;

    try {
        pollPage(currentDisabledSites, sendPlaybackMessage);
    } catch (err) {
        if (!isContextInvalidatedError(err)) {
            logger.error("scrapeAndSend failed:", err);
        }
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

// A worker restart can interrupt the reply while the page stays alive.
const RETRY_DELAYS = [150, 500, 1500, 5000, 15000];
let retryTimer: number | undefined;
function cancelRetry(): void {
    window.clearTimeout(retryTimer);
    retryTimer = undefined;
}

async function refreshPlayback(attempt = 0): Promise<void> {
    cancelRetry();
    if (!isContextValid()) return;
    stopObserving?.();
    stopObserving = undefined;
    playbackSession = null;
    const revision = ++settingsRevision;
    const active = () => revision === settingsRevision && isContextValid();

    // Never poll with stale site permissions while a refresh is pending.
    if (intervalId !== null) clearInterval(intervalId);
    intervalId = null;

    try {
        const settings = await browser.runtime.sendMessage({
            type: "GET_PLAYBACK_SETTINGS",
        });
        if (!active() || settings?.playbackSession === null) return;
        if (
            typeof settings?.playbackSession !== "string" ||
            !Array.isArray(settings.disabled) ||
            !Number.isFinite(settings.interval)
        ) {
            throw new Error("Missing playback settings");
        }
        playbackSession = settings.playbackSession;
        currentCheckInterval = Math.max(1, settings.interval);
        currentDisabledSites = new Set(settings.disabled);
        if (window === window.top) {
            const site = STRATEGIES.find((s) =>
                s.domains.includes(location.hostname),
            );
            if (site && !currentDisabledSites.has(site.key))
                stopObserving = site.observePlayback?.();
        }
        resetIdleState();
        startInterval();
        await scrapeAndSend();
        return;
    } catch (error) {
        if (!active() || isContextInvalidatedError(error)) return;
        if (attempt === 3)
            logger.warn(
                "[content] Playback paused until settings are available",
                error,
            );
        retryTimer = window.setTimeout(() => {
            if (active()) void refreshPlayback(attempt + 1);
        }, RETRY_DELAYS[attempt] ?? 30000);
    }
}

export default defineContentScript({
    matches: getContentScriptMatches(),
    allFrames: true,

    async main(ctx) {
        const windowRecord = window as unknown as Record<symbol, unknown>;
        const previousCleanup = windowRecord[CLEANUP_KEY];
        if (typeof previousCleanup === "function") {
            try {
                previousCleanup();
            } catch {}
        }

        scriptCtx = ctx;

        if (window === window.top)
            ctx.addEventListener(window, "online", () => {
                if (isContextValid())
                    void browser.runtime
                        .sendMessage({ type: "NETWORK_RESTORED" })
                        .catch(() => {});
            });
        const cleanup = (): void => {
            if (intervalId) clearInterval(intervalId);
            intervalId = null;
            cancelRetry();
            stopObserving?.();
            stopObserving = undefined;
            settingsRevision++;
            scriptCtx = null;
            if (!ctx.isInvalid)
                browser.runtime.onMessage.removeListener(onSettings);
            if (windowRecord[CLEANUP_KEY] === cleanup) {
                delete windowRecord[CLEANUP_KEY];
            }
        };

        windowRecord[CLEANUP_KEY] = cleanup;

        ctx.addEventListener(window, "wxt:locationchange", () => {
            void refreshPlayback();
        });

        function onSettings(message: unknown) {
            if (
                message &&
                typeof message === "object" &&
                "type" in message &&
                message.type === "PLAYBACK_SETTINGS_CHANGED"
            )
                void refreshPlayback();
        }
        browser.runtime.onMessage.addListener(onSettings);

        ctx.onInvalidated(cleanup);
        await refreshPlayback();
    },
});
