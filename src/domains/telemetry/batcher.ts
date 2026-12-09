/**
 * Telemetry Batcher
 * Batches events and errors, flushes periodically via browser.alarms
 * Persists queues across MV3 service worker restarts
 */

import { ApiError, apiClient, safeApiCall } from "@/shared/api";
import type { TelemetryIngestRequest } from "@/shared/api/types";
import { logger } from "@/shared/logger";
import { installId, telemetryEnabled } from "@/shared/storage";
import { getExtensionVersion } from "@/shared/version";
import type { ErrorAggregate, TelemetryEvent } from "./events";

const FLUSH_INTERVAL_MINUTES = 5;
const MAX_BATCH_SIZE = 50;
const STORAGE_KEY_EVENTS = "telemetry_event_queue";
const STORAGE_KEY_ERRORS = "telemetry_error_queue";
const ALARM_NAME = "telemetry_flush";

let eventQueue: TelemetryEvent[] = [];
let errorQueue: ErrorAggregate[] = [];
let isInitialized = false;

/**
 * Load queues from storage
 */
async function loadQueues(): Promise<void> {
    try {
        const storage = await browser.storage.local.get([
            STORAGE_KEY_EVENTS,
            STORAGE_KEY_ERRORS,
        ]);

        if (storage[STORAGE_KEY_EVENTS]) {
            eventQueue = storage[STORAGE_KEY_EVENTS] as TelemetryEvent[];
            // Trim if over limit
            if (eventQueue.length > MAX_BATCH_SIZE) {
                eventQueue = eventQueue.slice(-MAX_BATCH_SIZE);
            }
        }

        if (storage[STORAGE_KEY_ERRORS]) {
            errorQueue = storage[STORAGE_KEY_ERRORS] as ErrorAggregate[];
            if (errorQueue.length > MAX_BATCH_SIZE) {
                errorQueue = errorQueue.slice(-MAX_BATCH_SIZE);
            }
        }

        logger.log(
            `[telemetry] Loaded ${eventQueue.length} events, ${errorQueue.length} errors from storage`,
        );
    } catch (e) {
        logger.warn("[telemetry] Failed to load queues from storage:", e);
    }
}

/**
 * Save queues to storage
 */
async function saveQueues(): Promise<void> {
    try {
        await browser.storage.local.set({
            [STORAGE_KEY_EVENTS]: eventQueue,
            [STORAGE_KEY_ERRORS]: errorQueue,
        });
    } catch (e) {
        logger.warn("[telemetry] Failed to save queues to storage:", e);
    }
}

/**
 * Add event to queue
 */
export function enqueueEvent(event: TelemetryEvent): void {
    if (eventQueue.length >= MAX_BATCH_SIZE) {
        eventQueue.shift();
    }
    eventQueue.push(event);
    void saveQueues();
}

/**
 * Add error to queue
 */
export function enqueueError(error: ErrorAggregate): void {
    if (errorQueue.length >= MAX_BATCH_SIZE) {
        errorQueue.shift();
    }
    errorQueue.push(error);
    void saveQueues();
}

/**
 * Flush queued events and errors to backend
 */
async function flush(): Promise<void> {
    const enabled = await telemetryEnabled.getValue();
    if (!enabled) {
        eventQueue = [];
        errorQueue = [];
        await saveQueues();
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
    await saveQueues();

    const payload: TelemetryIngestRequest = {
        events: eventsToSend,
        errors: errorsToSend,
    };

    await safeApiCall(async () => {
        try {
            const result = await apiClient.sendTelemetryIngest(payload);
            logger.log(
                `[telemetry] Flushed ${result.events_ingested} events, ${result.errors_ingested} errors`,
            );
        } catch (e) {
            // Handle 404 gracefully - endpoint may not exist yet
            if (e instanceof ApiError && e.status === 404) {
                logger.log(
                    "[telemetry] Telemetry ingest endpoint not found (404), skipping flush",
                );
                // Re-queue events/errors for next flush attempt
                eventQueue.unshift(...eventsToSend);
                errorQueue.unshift(...errorsToSend);
                await saveQueues();
                return;
            }
            throw e;
        }
    });
}

/**
 * Schedule periodic flush using browser.alarms
 */
async function scheduleFlush(): Promise<void> {
    const alarm = await browser.alarms.get(ALARM_NAME);
    if (!alarm) {
        try {
            await browser.alarms.create(ALARM_NAME, {
                periodInMinutes: FLUSH_INTERVAL_MINUTES,
            });
            logger.log("[telemetry] Flush alarm created");
        } catch (e) {
            logger.error("[telemetry] Failed to create flush alarm:", e);
        }
    }
}

/**
 * Initialize telemetry batcher
 */
export async function initTelemetry(): Promise<void> {
    if (isInitialized) return;
    isInitialized = true;

    // Load persisted queues
    await loadQueues();

    // Schedule periodic flush
    await scheduleFlush();

    // Register alarm listener
    browser.alarms.onAlarm.addListener((alarm) => {
        if (alarm.name === ALARM_NAME) {
            void flush();
        }
    });

    // Watch telemetryEnabled - clear queues immediately when disabled
    telemetryEnabled.watch((enabled) => {
        if (!enabled) {
            eventQueue = [];
            errorQueue = [];
            void saveQueues();
            logger.log(
                "[telemetry] Telemetry disabled, cleared persisted queues",
            );
        }
    });

    logger.log("[telemetry] Initialized");
}

/**
 * Fire install telemetry event (called from lifecycle listener on install)
 */
export async function fireInstallTelemetry(): Promise<void> {
    const { buildInstallEvent } = await import("./events");
    const installEvent = await buildInstallEvent();
    enqueueEvent(installEvent);
    await flush();
}

/**
 * Fire update telemetry event (called from lifecycle listener on update)
 */
export async function fireUpdateTelemetry(): Promise<void> {
    const { buildUpdateEvent } = await import("./events");
    const updateEvent = await buildUpdateEvent();
    enqueueEvent(updateEvent);
    await flush();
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
        const { buildSiteUsageEvent } = await import("./events");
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

/**
 * Handle alarm (exported for background/index.ts)
 */
export async function onTelemetryAlarm(alarmName: string): Promise<void> {
    if (alarmName === ALARM_NAME) {
        await flush();
    }
}

/**
 * Send analytics ping for DAU/WAU tracking
 * Respects telemetryEnabled setting
 */
export async function sendAnalyticsPing(site: string): Promise<void> {
    const enabled = await telemetryEnabled.getValue();
    if (!enabled) return;

    try {
        const id = await installId.getValue();
        if (!id) return;

        await apiClient.sendAnalyticsPing({
            installId: id,
            browser: navigator.userAgent.toLowerCase().includes("firefox")
                ? "firefox"
                : navigator.userAgent.toLowerCase().includes("edg")
                  ? "edge"
                  : "chrome",
            extensionVersion: getExtensionVersion(),
            os: navigator.platform,
            site,
        });
        logger.log(`[analytics] Session ping sent for ${site}`);
    } catch (e) {
        logger.warn("[analytics] Session ping failed:", e);
    }
}
