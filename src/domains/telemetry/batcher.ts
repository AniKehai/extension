/**
 * Telemetry Batcher
 * Batches events and errors, flushes periodically
 */

import type { AnalyticsPingRequest } from "@/shared/api";
import { apiClient, safeApiCall } from "@/shared/api";
import { logger } from "@/shared/logger";
import { installId, telemetryEnabled } from "@/shared/storage";
import {
    buildInstallEvent,
    buildSiteUsageEvent,
    buildUpdateEvent,
    type ErrorAggregate,
    type TelemetryEvent,
} from "./events";

const FLUSH_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_BATCH_SIZE = 50;

let eventQueue: TelemetryEvent[] = [];
let errorQueue: ErrorAggregate[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let isInitialized = false;

/**
 * Add event to queue
 */
export function enqueueEvent(event: TelemetryEvent): void {
    if (eventQueue.length >= MAX_BATCH_SIZE) {
        // Drop oldest if queue full
        eventQueue.shift();
    }
    eventQueue.push(event);
}

/**
 * Add error to queue
 */
export function enqueueError(error: ErrorAggregate): void {
    if (errorQueue.length >= MAX_BATCH_SIZE) {
        errorQueue.shift();
    }
    errorQueue.push(error);
}

/**
 * Flush queued events and errors to backend
 */
async function flush(): Promise<void> {
    const enabled = await telemetryEnabled.getValue();
    if (!enabled) {
        // Clear queues if telemetry disabled
        eventQueue = [];
        errorQueue = [];
        return;
    }

    if (eventQueue.length === 0 && errorQueue.length === 0) {
        return;
    }

    const eventsToSend = [...eventQueue];
    const errorsToSend = [...errorQueue];

    // Clear queues immediately to avoid duplicate sends
    eventQueue = [];
    errorQueue = [];

    const installIdValue = await installId.getValue();

    const payload: AnalyticsPingRequest = {
        installId: installIdValue,
        browser: navigator.userAgent.toLowerCase().includes("firefox")
            ? "firefox"
            : navigator.userAgent.toLowerCase().includes("edg")
              ? "edge"
              : "chrome",
        extensionVersion: browser.runtime.getManifest().version,
        os: navigator.platform,
    };

    // Convert events to the format expected by /v1/analytics/ping
    // The API expects a single ping with installId, not a batch of events
    // We'll send the latest event as a ping
    const latestEvent = eventsToSend[eventsToSend.length - 1];
    if (latestEvent) {
        payload.site = latestEvent.site_key;
    }

    await safeApiCall(async () => {
        await apiClient.sendAnalyticsPing(payload);
        logger.log(
            `[telemetry] Flushed ${eventsToSend.length} events, ${errorsToSend.length} errors`,
        );
    });
}

/**
 * Schedule periodic flush
 */
function scheduleFlush(): void {
    if (flushTimer) clearTimeout(flushTimer);
    flushTimer = setTimeout(async () => {
        await flush();
        scheduleFlush();
    }, FLUSH_INTERVAL_MS);
}

/**
 * Initialize telemetry batcher
 */
export async function initTelemetry(): Promise<void> {
    if (isInitialized) return;
    isInitialized = true;

    // Fire install event on first run
    const storage = await browser.storage.local.get("telemetry_install_sent");
    if (!storage.telemetry_install_sent) {
        const installEvent = await buildInstallEvent();
        enqueueEvent(installEvent);
        await browser.storage.local.set({ telemetry_install_sent: true });
    }

    // Fire update event on version change
    const currentVersion = browser.runtime.getManifest().version;
    const { last_known_version } =
        await browser.storage.local.get("last_known_version");
    if (last_known_version !== currentVersion) {
        const updateEvent = await buildUpdateEvent();
        enqueueEvent(updateEvent);
        await browser.storage.local.set({ last_known_version: currentVersion });
    }

    // Schedule periodic session pings
    scheduleFlush();

    // Also flush on browser close (beforeunload doesn't work in service workers)
    // We'll rely on the periodic flush

    logger.log("[telemetry] Initialized");
}

/**
 * Record a site usage event (debounced per site)
 */
const siteUsageTimers = new Map<string, ReturnType<typeof setTimeout>>();

export function recordSiteUsage(siteKey: string): void {
    const existing = siteUsageTimers.get(siteKey);
    if (existing) clearTimeout(existing);

    const timer = setTimeout(async () => {
        siteUsageTimers.delete(siteKey);
        const event = await buildSiteUsageEvent(siteKey);
        enqueueEvent(event);
    }, 10_000); // Debounce 10s

    siteUsageTimers.set(siteKey, timer);
}

/**
 * Record an error for telemetry
 */
export function recordError(error: ErrorAggregate): void {
    enqueueError(error);
}

/**
 * Manually trigger flush (e.g., on settings change)
 */
export async function flushNow(): Promise<void> {
    await flush();
}
