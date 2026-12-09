/**
 * Leaderboard Heartbeat
 * Sends watch-time sync to backend every 60s when conditions are met
 */

import { exchangeForBackendToken } from "@/domains/discord/auth";
import { getRawState, hasActiveSession } from "@/domains/playback";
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

const MAX_RETRIES = 3;
const BASE_RETRY_DELAY_MS = 1_000;

// Track pause state for accurate deltaSeconds calculation
let lastUnpausedAt = 0;
let accumulatedPausedMs = 0;
let wasPaused = false;

/**
 * Check if all conditions are met for sending heartbeat
 */
async function shouldSendHeartbeat(
    gatewayConnected: boolean,
): Promise<boolean> {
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
    if (!gatewayConnected) return false;
    if (!hasActiveSession()) return false;

    // Check if current site is disabled
    const rawState = getRawState();
    if (rawState.siteKey) {
        const disabledSitesValue = await disabledSites.getValue();
        const disabledSet = new Set(disabledSitesValue ?? []);
        if (disabledSet.has(rawState.siteKey)) return false;
    }

    // Don't send heartbeat if playback is paused
    if (rawState.isPaused) return false;

    return true;
}

/**
 * Update pause tracking state
 * Call this when playback pause state changes
 */
export function updateHeartbeatPauseState(isPaused: boolean): void {
    const now = Date.now();
    if (isPaused && !wasPaused) {
        // Just paused - record accumulated unpaused time
        if (lastUnpausedAt > 0) {
            accumulatedPausedMs += now - lastUnpausedAt;
        }
        lastUnpausedAt = 0;
        wasPaused = true;
    } else if (!isPaused && wasPaused) {
        // Just resumed - start new unpaused period
        lastUnpausedAt = now;
        wasPaused = false;
    }
}

/**
 * Reset pause tracking (e.g., on new session)
 */
export function resetHeartbeatPauseTracking(): void {
    lastUnpausedAt = 0;
    accumulatedPausedMs = 0;
    wasPaused = false;
}

/**
 * Build the watch-time sync payload
 * deltaSeconds is computed strictly from elapsed unpaused time since lastSyncedAt
 */
function buildSyncPayload(): WatchTimeSyncRequest {
    const now = Date.now();
    let deltaSeconds = 0;

    if (lastUnpausedAt > 0) {
        // Currently unpaused - calculate elapsed since last sync
        const elapsedMs = now - lastUnpausedAt - accumulatedPausedMs;
        if (elapsedMs > 0) {
            deltaSeconds = Math.floor(elapsedMs / 1000);
        }
    }
    // If paused or no unpaused time yet, deltaSeconds remains 0 (no sync sent)

    const rawState = getRawState();
    const site = rawState.siteKey ?? "unknown";

    // Reset tracking for next interval
    lastUnpausedAt = now;
    accumulatedPausedMs = 0;

    return { deltaSeconds, site };
}

/**
 * Send watch-time sync with retry logic
 */
async function sendHeartbeat(): Promise<boolean> {
    const payload = buildSyncPayload();

    // Only send if we have positive deltaSeconds
    if (payload.deltaSeconds <= 0) {
        return true; // Nothing to sync, but not an error
    }

    const jwt = await backendJwt.getValue();

    if (!jwt) {
        logger.log("[heartbeat] No JWT available");
        return false;
    }

    apiClient.setToken(jwt);

    let authRecoveryAttempted = false;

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
                if (e.isAuthError() && !authRecoveryAttempted) {
                    logger.warn(
                        "[heartbeat] Auth error, attempting token recovery",
                    );
                    authRecoveryAttempted = true;

                    // Try to recover by exchanging stored Discord token for new backend JWT
                    const storage =
                        await browser.storage.local.get("discord_token");
                    const discordToken = storage.discord_token;
                    if (discordToken && typeof discordToken === "string") {
                        try {
                            await exchangeForBackendToken(discordToken);
                            const newJwt = await backendJwt.getValue();
                            if (newJwt) {
                                apiClient.setToken(newJwt);
                                // Retry this attempt with new token
                                continue;
                            }
                        } catch (recoveryError) {
                            logger.error(
                                "[heartbeat] Token recovery failed:",
                                recoveryError,
                            );
                        }
                    }

                    // Recovery failed or no token available
                    logger.warn(
                        "[heartbeat] Auth recovery failed, clearing JWT",
                    );
                    await backendJwt.setValue(null);
                    return false;
                }
                if (e.isAuthError()) {
                    // Auth error but recovery already attempted
                    logger.warn(
                        "[heartbeat] Auth error after recovery attempt, clearing JWT",
                    );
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
    const { gateway } = await import("@/entrypoints/background/state");
    const shouldSend = await shouldSendHeartbeat(gateway.isConnected());
    if (!shouldSend) {
        return;
    }

    await sendHeartbeat();
}

/**
 * Check if the heartbeat alarm exists (replaces in-memory boolean)
 */
async function getHeartbeatAlarm(): Promise<unknown> {
    return browser.alarms.get("leaderboard_heartbeat");
}

/**
 * Create the heartbeat alarm if conditions are met
 */
export async function ensureHeartbeatAlarm(
    gatewayConnected: boolean,
): Promise<void> {
    const shouldSend = await shouldSendHeartbeat(gatewayConnected);
    const alarm = await getHeartbeatAlarm();

    if (shouldSend && !alarm) {
        try {
            await browser.alarms.create("leaderboard_heartbeat", {
                periodInMinutes: 1,
            });
            logger.log("[heartbeat] Alarm created");
        } catch (e) {
            logger.error("[heartbeat] Failed to create alarm:", e);
        }
    } else if (!shouldSend && alarm) {
        try {
            await browser.alarms.clear("leaderboard_heartbeat");
            logger.log("[heartbeat] Alarm cleared");
        } catch (e) {
            logger.error("[heartbeat] Failed to clear alarm:", e);
        }
    }
}

/**
 * Initialize heartbeat system - call on startup and when settings change
 */
export async function initHeartbeat(gatewayConnected: boolean): Promise<void> {
    // Set up watchers for conditions that affect heartbeat
    const unwatchers = [
        activityEnabled.watch(
            () => void ensureHeartbeatAlarm(gatewayConnected),
        ),
        leaderboardOptIn.watch(
            () => void ensureHeartbeatAlarm(gatewayConnected),
        ),
        privacyEnabled.watch(() => void ensureHeartbeatAlarm(gatewayConnected)),
        backendJwt.watch(() => void ensureHeartbeatAlarm(gatewayConnected)),
        disabledSites.watch(() => void ensureHeartbeatAlarm(gatewayConnected)),
    ];

    // Initial check
    await ensureHeartbeatAlarm(gatewayConnected);

    // Store unwatchers for cleanup if needed (background runs forever)
    // In practice, these run for the lifetime of the background worker
    (
        globalThis as { __heartbeatUnwatchers?: (() => void)[] }
    ).__heartbeatUnwatchers = unwatchers;
}

/**
 * Call when presence updates to potentially trigger immediate sync
 */
export async function onPresenceUpdate(
    gatewayConnected: boolean,
): Promise<void> {
    const shouldSend = await shouldSendHeartbeat(gatewayConnected);
    if (shouldSend) {
        // Don't await - fire and forget to not block presence updates
        void sendHeartbeat();
    }
}

/**
 * Call when playback session starts (to start tracking unpaused time)
 */
export function onSessionStart(): void {
    resetHeartbeatPauseTracking();
    lastUnpausedAt = Date.now();
    wasPaused = false;
}
