/**
 * Leaderboard Heartbeat
 * Sends watch-time sync to backend every 60s when conditions are met
 */

import { getRawState, hasActiveSession } from "@/domains/playback";
import { gateway } from "@/entrypoints/background/state";
import type { WatchTimeSyncRequest } from "@/shared/api";
import { ApiError, apiClient } from "@/shared/api";
import { logger } from "@/shared/logger";
import {
    activityEnabled,
    backendJwt,
    disabledSites,
    leaderboardOptIn,
    privacyEnabled,
} from "@/shared/storage";

const _HEARTBEAT_INTERVAL_MS = 60_000; // 60 seconds
const MAX_RETRIES = 3;
const BASE_RETRY_DELAY_MS = 1_000;

let heartbeatAlarmCreated = false;
let lastSyncedAt = 0;

/**
 * Check if all conditions are met for sending heartbeat
 */
async function shouldSendHeartbeat(): Promise<boolean> {
    const [
        activityEnabledValue,
        leaderboardOptInValue,
        privacyEnabledValue,
        jwt,
    ] = await Promise.all([
        activityEnabled.getValue(),
        leaderboardOptIn.getValue(),
        privacyEnabled.getValue(),
        backendJwt.getValue(),
    ]);

    if (!activityEnabledValue) return false;
    if (!leaderboardOptInValue) return false;
    if (privacyEnabledValue) return false;
    if (!jwt) return false;
    if (!gateway.isConnected()) return false;
    if (!hasActiveSession()) return false;

    // Check if current site is disabled
    const rawState = getRawState();
    if (rawState.siteKey) {
        const disabledSitesValue = await disabledSites.getValue();
        const disabledSet = new Set(disabledSitesValue ?? []);
        if (disabledSet.has(rawState.siteKey)) return false;
    }

    return true;
}

/**
 * Build the watch-time sync payload
 */
function buildSyncPayload(): WatchTimeSyncRequest {
    const now = Date.now();
    let deltaSeconds = 60;

    if (lastSyncedAt > 0) {
        const elapsedMs = now - lastSyncedAt;
        const elapsedSeconds = Math.floor(elapsedMs / 1000);
        // Cap at elapsed + 5s buffer, max 180s (server also caps at 180)
        deltaSeconds = Math.min(elapsedSeconds + 5, 180);
    }

    const rawState = getRawState();
    const site = rawState.siteKey ?? "unknown";

    lastSyncedAt = now;

    return { deltaSeconds, site };
}

/**
 * Send watch-time sync with retry logic
 */
async function sendHeartbeat(): Promise<boolean> {
    const payload = buildSyncPayload();
    const jwt = await backendJwt.getValue();

    if (!jwt) {
        logger.log("[heartbeat] No JWT available");
        return false;
    }

    apiClient.setToken(jwt);

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
        try {
            const result = await apiClient.syncWatchTime(payload);

            if (result.accepted) {
                logger.log(
                    "[heartbeat] Sync accepted, added:",
                    result.addedSeconds,
                );
                return true;
            }

            if (result.reason === "opted_out") {
                logger.log("[heartbeat] User opted out of leaderboard");
                return false;
            }

            logger.warn("[heartbeat] Sync not accepted:", result);
        } catch (e) {
            if (e instanceof ApiError) {
                if (e.isAuthError()) {
                    logger.warn("[heartbeat] Auth error, clearing JWT");
                    await backendJwt.setValue(null);
                    return false;
                }
                if (e.isRateLimited()) {
                    logger.warn("[heartbeat] Rate limited, will retry");
                }
                if (e.isServerError() || e.isNetworkError()) {
                    logger.warn(
                        `[heartbeat] Attempt ${attempt + 1} failed:`,
                        e.message,
                    );
                }
            } else {
                logger.error("[heartbeat] Unexpected error:", e);
            }
        }

        // Exponential backoff before retry
        if (attempt < MAX_RETRIES - 1) {
            const delay = BASE_RETRY_DELAY_MS * 2 ** attempt;
            await new Promise((resolve) => setTimeout(resolve, delay));
        }
    }

    logger.error("[heartbeat] All retries exhausted");
    return false;
}

/**
 * Alarm handler for periodic heartbeat
 */
export async function onHeartbeatAlarm(): Promise<void> {
    const shouldSend = await shouldSendHeartbeat();
    if (!shouldSend) {
        return;
    }

    await sendHeartbeat();
}

/**
 * Create the heartbeat alarm if conditions are met
 */
export async function ensureHeartbeatAlarm(): Promise<void> {
    const shouldSend = await shouldSendHeartbeat();

    if (shouldSend && !heartbeatAlarmCreated) {
        try {
            await browser.alarms.create("leaderboard_heartbeat", {
                periodInMinutes: 1,
            });
            heartbeatAlarmCreated = true;
            logger.log("[heartbeat] Alarm created");
        } catch (e) {
            logger.error("[heartbeat] Failed to create alarm:", e);
        }
    } else if (!shouldSend && heartbeatAlarmCreated) {
        try {
            await browser.alarms.clear("leaderboard_heartbeat");
            heartbeatAlarmCreated = false;
            logger.log("[heartbeat] Alarm cleared");
        } catch (e) {
            logger.error("[heartbeat] Failed to clear alarm:", e);
        }
    }
}

/**
 * Initialize heartbeat system - call on startup and when settings change
 */
export async function initHeartbeat(): Promise<void> {
    // Set up watchers for conditions that affect heartbeat
    const unwatchers = [
        activityEnabled.watch(() => void ensureHeartbeatAlarm()),
        leaderboardOptIn.watch(() => void ensureHeartbeatAlarm()),
        privacyEnabled.watch(() => void ensureHeartbeatAlarm()),
        backendJwt.watch(() => void ensureHeartbeatAlarm()),
        disabledSites.watch(() => void ensureHeartbeatAlarm()),
    ];

    // Initial check
    await ensureHeartbeatAlarm();

    // Store unwatchers for cleanup if needed (background runs forever)
    // In practice, these run for the lifetime of the background worker
    (
        globalThis as { __heartbeatUnwatchers?: (() => void)[] }
    ).__heartbeatUnwatchers = unwatchers;
}

/**
 * Call when presence updates to potentially trigger immediate sync
 */
export async function onPresenceUpdate(): Promise<void> {
    const shouldSend = await shouldSendHeartbeat();
    if (shouldSend) {
        // Don't await - fire and forget to not block presence updates
        void sendHeartbeat();
    }
}
