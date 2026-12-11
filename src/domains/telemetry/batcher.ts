import { ApiError, apiClient } from "@/shared/api";
import { logger } from "@/shared/logger";
import { installId, telemetryEnabled } from "@/shared/storage";
import { getExtensionVersion } from "@/shared/version";
import {
    buildInstallEvent,
    buildSiteUsageEvent,
    buildUpdateEvent,
    type ErrorAggregate,
    type TelemetryEvent,
} from "./events";

const ALARM_NAME = "telemetry_flush";
const MAX_BATCH_SIZE = 50;
const STORAGE_KEY_EVENTS = "telemetry_event_queue";
const STORAGE_KEY_ERRORS = "telemetry_error_queue";

let events: TelemetryEvent[] = [];
let errors: ErrorAggregate[] = [];
let initialization: Promise<void> | undefined;
let writes = Promise.resolve();
let inFlight: Promise<void> | undefined;
let preferenceVersion = 0;
const siteUsageTimers = new Map<string, ReturnType<typeof setTimeout>>();

function saveQueues(): Promise<void> {
    return browser.storage.local.set({
        [STORAGE_KEY_EVENTS]: events,
        [STORAGE_KEY_ERRORS]: errors,
    });
}

function updateQueues(update: () => void): Promise<void> {
    writes = writes
        .then(async () => {
            await initTelemetry();
            update();
            await saveQueues();
        })
        .catch((error: unknown) =>
            logger.warn("[telemetry] Queue update failed", error),
        );
    return writes;
}

export function initTelemetry(): Promise<void> {
    if (initialization) return initialization;

    telemetryEnabled.watch((enabled) => {
        if (enabled) return;
        preferenceVersion++;
        for (const timer of siteUsageTimers.values()) clearTimeout(timer);
        siteUsageTimers.clear();
        void updateQueues(() => {
            events = [];
            errors = [];
        });
    });

    initialization = (async () => {
        const stored = await browser.storage.local.get([
            STORAGE_KEY_EVENTS,
            STORAGE_KEY_ERRORS,
        ]);
        if (await telemetryEnabled.getValue()) {
            events =
                (
                    stored[STORAGE_KEY_EVENTS] as TelemetryEvent[] | undefined
                )?.slice(-MAX_BATCH_SIZE) ?? [];
            errors =
                (
                    stored[STORAGE_KEY_ERRORS] as ErrorAggregate[] | undefined
                )?.slice(-MAX_BATCH_SIZE) ?? [];
        } else {
            await saveQueues();
        }
        if (!(await browser.alarms.get(ALARM_NAME))) {
            await browser.alarms.create(ALARM_NAME, { periodInMinutes: 5 });
        }
    })().catch((error: unknown) =>
        logger.warn("[telemetry] Initialization failed", error),
    );
    return initialization;
}

async function collect(
    build: (version: number) => Promise<void>,
): Promise<void> {
    const version = preferenceVersion;
    try {
        await initTelemetry();
        if (
            version === preferenceVersion &&
            (await telemetryEnabled.getValue())
        ) {
            await build(version);
        }
    } catch (error) {
        logger.warn("[telemetry] Collection failed", error);
    }
}

function enqueueEvent(event: TelemetryEvent, version: number): Promise<void> {
    return updateQueues(() => {
        if (version !== preferenceVersion) return;
        events = [...events, event].slice(-MAX_BATCH_SIZE);
    });
}

async function sendQueued(): Promise<void> {
    const version = preferenceVersion;
    await initTelemetry();
    await writes;
    if (!(await telemetryEnabled.getValue()) || version !== preferenceVersion)
        return;
    if (events.length === 0 && errors.length === 0) return;

    const batch = { events, errors };
    try {
        await apiClient.sendTelemetryIngest(batch);
        await updateQueues(() => {
            if (version !== preferenceVersion) return;
            events = events.filter((event) => !batch.events.includes(event));
            errors = errors.filter((error) => !batch.errors.includes(error));
        });
    } catch (error) {
        // The ingest endpoint is optional. Keep a bounded queue for later alarms.
        if (!(error instanceof ApiError && error.status === 404)) {
            logger.warn("[telemetry] Send failed, queued for retry", error);
        }
    }
}

function flush(): Promise<void> {
    inFlight ??= sendQueued()
        .catch((error: unknown) => {
            logger.warn("[telemetry] Flush failed", error);
        })
        .finally(() => {
            inFlight = undefined;
        });
    return inFlight;
}

export function fireInstallTelemetry(): Promise<void> {
    return collect(async (version) => {
        await enqueueEvent(await buildInstallEvent(), version);
        await flush();
    });
}

export function fireUpdateTelemetry(): Promise<void> {
    return collect(async (version) => {
        await enqueueEvent(await buildUpdateEvent(), version);
        await flush();
    });
}

export function recordSiteUsage(siteKey: string): void {
    void collect(async (version) => {
        if (version !== preferenceVersion) return;
        const existing = siteUsageTimers.get(siteKey);
        if (existing) clearTimeout(existing);

        const timer = setTimeout(() => {
            siteUsageTimers.delete(siteKey);
            void collect(async () => {
                await enqueueEvent(await buildSiteUsageEvent(siteKey), version);
            });
        }, 10_000);
        siteUsageTimers.set(siteKey, timer);
    });
}

export function recordError(error: ErrorAggregate): void {
    void collect(async (version) => {
        await updateQueues(() => {
            if (version !== preferenceVersion) return;
            errors = [...errors, error].slice(-MAX_BATCH_SIZE);
        });
    });
}

export async function onTelemetryAlarm(alarmName: string): Promise<void> {
    if (alarmName === ALARM_NAME) await flush();
}

export async function sendAnalyticsPing(site: string): Promise<void> {
    const enabled = await telemetryEnabled.getValue();
    if (!enabled) return;

    try {
        const id = await installId.getValue();
        if (!id || !(await telemetryEnabled.getValue())) return;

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
