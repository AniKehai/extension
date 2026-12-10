/**
 * Leaderboard Heartbeat - Session-Persisted Local Accumulator & Batched Flusher
 * Tracks watch-time independently of Discord Gateway, persists across MV3 service worker restarts.
 */

import { exchangeForBackendToken } from "@/domains/discord/auth";
import { hasActiveSession } from "@/domains/playback";
import type { WatchTimeSyncRequest } from "@/shared/api";
import { ApiError, apiClient } from "@/shared/api";
import { logger } from "@/shared/logger";
import {
    activityEnabled,
    backendJwt,
    disabledSites,
    leaderboardOptIn,
    privacyEnabled,
    watchTimeAccumulator,
} from "@/shared/storage";

const MAX_RETRIES = 3;
const BASE_RETRY_DELAY_MS = 1_000;

// Flush alarm period (3 minutes) - evaluated dynamically via storage watchers
const FLUSH_PERIOD_MINUTES = 3;

// Minimum batch size (seconds) before sending a flush (non-forced)
const MIN_BATCH_SECONDS = 10;

// Threshold to trigger eager flush (150s = 2.5 min, safely under backend 180s max)
const EAGER_FLUSH_THRESHOLD_MS = 150_000;

// Maximum deltaSeconds per request (backend contract)
const MAX_DELTA_SECONDS = 180;

// Maximum wall-delta to accept a tick (30s - handles sleep/wake)
const MAX_WALL_DELTA_MS = 30_000;

// Maximum video delta multiplier for seeking detection (2.5x playback speed)
const MAX_VIDEO_DELTA_MULTIPLIER = 2.5;

// Maximum single tick credit cap (10s)
const MAX_TICK_CREDIT_MS = 10_000;

// Promise queue for serializing tick updates
let tickQueue: Promise<void> = Promise.resolve();

// Single-flight sync lock
let syncInFlight: Promise<boolean> | null = null;

/**
 * Check if all conditions are met for tracking watchtime
 * (Does NOT require gatewayConnected - watchtime is independent of Discord)
 */
async function checkEligibility(siteKey: string): Promise<boolean> {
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
    if (!hasActiveSession()) return false;

    // Check if current site is disabled
    const disabledSitesValue = await disabledSites.getValue();
    const disabledSet = new Set(disabledSitesValue ?? []);
    if (disabledSet.has(siteKey)) return false;

    return true;
}

/**
 * Get current accumulator state from storage
 */
async function getAccumulator(): Promise<{
    pendingMs: number;
    siteKey: string | null;
    lastVideoMs: number | null;
    lastTickAt: number | null;
    wasPaused: boolean;
}> {
    const data = await watchTimeAccumulator.getValue();
    return (
        data ?? {
            pendingMs: 0,
            siteKey: null,
            lastVideoMs: null,
            lastTickAt: null,
            wasPaused: false,
        }
    );
}

/**
 * Update accumulator state in storage
 */
async function setAccumulator(data: {
    pendingMs: number;
    siteKey: string | null;
    lastVideoMs: number | null;
    lastTickAt: number | null;
    wasPaused: boolean;
}): Promise<void> {
    await watchTimeAccumulator.setValue(data);
}

/**
 * Reset accumulator to initial state
 */
async function resetAccumulator(): Promise<void> {
    await setAccumulator({
        pendingMs: 0,
        siteKey: null,
        lastVideoMs: null,
        lastTickAt: null,
        wasPaused: false,
    });
}

/**
 * Core tick recording - serializes through promise queue to prevent races
 */
export async function recordPlaybackTick(input: {
    currentMs: number;
    durationMs: number;
    isPaused: boolean;
    isActiveTab: boolean;
    siteKey: string;
}): Promise<void> {
    const { currentMs, isPaused, isActiveTab, siteKey } = input;

    // Serialize through promise queue to prevent races on storage reads/writes
    const tickPromise = tickQueue.then(async () => {
        // Check eligibility before doing any work
        const eligible = await checkEligibility(siteKey);

        // Get current accumulator state
        const acc = await getAccumulator();

        // If siteKey changed mid-session and we have pending time, flush previous site first
        if (
            acc.siteKey !== null &&
            acc.siteKey !== siteKey &&
            acc.pendingMs >= 1000
        ) {
            await flushWatchTime("site_change", true);
            // Re-read accumulator after flush
            const newAcc = await getAccumulator();
            if (newAcc.pendingMs === 0 && newAcc.siteKey === null) {
                // Flush reset the accumulator, start fresh for new site
            }
        }

        // Always update siteKey and timestamps for tracking
        // But only credit time if eligible and active
        const now = Date.now();

        if (!eligible) {
            // Update tracking fields without crediting time
            await setAccumulator({
                ...acc,
                siteKey,
                lastVideoMs: currentMs,
                lastTickAt: now,
                wasPaused: isPaused,
            });
            return;
        }

        // If not active tab, don't credit time but keep timestamps fresh
        if (!isActiveTab) {
            await setAccumulator({
                ...acc,
                siteKey,
                lastVideoMs: currentMs,
                lastTickAt: now,
                wasPaused: isPaused,
            });
            return;
        }

        // Calculate deltas
        const wallDeltaMs = acc.lastTickAt !== null ? now - acc.lastTickAt : 0;
        const videoDeltaMs =
            acc.lastVideoMs !== null ? currentMs - acc.lastVideoMs : 0;

        // Validate deltas
        if (wallDeltaMs <= 0 || wallDeltaMs > MAX_WALL_DELTA_MS) {
            // Sleep/wake or missed ticks - reset timestamps but don't credit
            await setAccumulator({
                ...acc,
                siteKey,
                lastVideoMs: currentMs,
                lastTickAt: now,
                wasPaused: isPaused,
            });
            return;
        }

        if (videoDeltaMs <= 0) {
            // Buffering, stalled, or backward seek - don't credit, update timestamps
            await setAccumulator({
                ...acc,
                siteKey,
                lastVideoMs: currentMs,
                lastTickAt: now,
                wasPaused: isPaused,
            });
            return;
        }

        // Detect forward seek/scrubbing: video advanced faster than wall time allows
        let creditedMs = 0;
        if (videoDeltaMs > wallDeltaMs * MAX_VIDEO_DELTA_MULTIPLIER) {
            // Forward seek detected - cap to wall time (max 10s per tick)
            creditedMs = Math.min(wallDeltaMs, MAX_TICK_CREDIT_MS);
        } else {
            // Normal playback (0.5x to 2.5x) - credit min of video and wall*2.5
            creditedMs = Math.min(
                videoDeltaMs,
                wallDeltaMs * MAX_VIDEO_DELTA_MULTIPLIER,
            );
        }

        // Handle pause transition: credit final active slice
        if (!acc.wasPaused && isPaused) {
            // Credit the accumulated time up to now
            creditedMs += acc.pendingMs;
            // Flush immediately on pause
            await setAccumulator({
                pendingMs: creditedMs,
                siteKey,
                lastVideoMs: currentMs,
                lastTickAt: now,
                wasPaused: true,
            });
            await flushWatchTime("paused", false);
            return;
        }

        // Normal accumulation
        const newPendingMs = acc.pendingMs + creditedMs;

        await setAccumulator({
            pendingMs: newPendingMs,
            siteKey,
            lastVideoMs: currentMs,
            lastTickAt: now,
            wasPaused: isPaused,
        });

        // Eager flush if threshold reached
        if (newPendingMs >= EAGER_FLUSH_THRESHOLD_MS) {
            await flushWatchTime("threshold", false);
        }
    });

    // Chain the promise to the queue for serialization
    tickQueue = tickPromise;
    await tickPromise;
}

/**
 * Batched single-flight flusher with retry logic and remainder preservation
 */
export async function flushWatchTime(
    reason: string,
    forceSmallBatch: boolean = false,
): Promise<boolean> {
    // Single-flight lock
    if (syncInFlight) {
        return syncInFlight;
    }

    syncInFlight = (async () => {
        const acc = await getAccumulator();
        const wholeSeconds = Math.floor(acc.pendingMs / 1000);

        // Skip if nothing to send
        if (wholeSeconds <= 0) {
            syncInFlight = null;
            return true;
        }

        // Skip small batches unless forced
        if (!forceSmallBatch && wholeSeconds < MIN_BATCH_SECONDS) {
            syncInFlight = null;
            return true;
        }

        // Clamp to backend max
        const deltaSeconds = Math.min(wholeSeconds, MAX_DELTA_SECONDS);

        // Deduct upfront - we'll restore on failure
        const sentMs = deltaSeconds * 1000;
        const remainingMs = acc.pendingMs - sentMs;

        // Pre-update accumulator with remaining (preserves sub-second remainder)
        await setAccumulator({
            ...acc,
            pendingMs: remainingMs,
        });

        const jwt = await backendJwt.getValue();
        if (!jwt) {
            logger.log("[heartbeat] No JWT available for flush");
            // Restore on auth failure
            await setAccumulator(acc);
            syncInFlight = null;
            return false;
        }

        apiClient.setToken(jwt);

        let authRecoveryAttempted = false;

        for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
            try {
                const payload: WatchTimeSyncRequest = {
                    deltaSeconds,
                    site: acc.siteKey ?? "unknown",
                };

                const result = await apiClient.syncWatchTime(payload);

                if (result.accepted) {
                    logger.log(
                        `[heartbeat] Flush (${reason}) accepted, added: ${result.addedSeconds}s (sent ${deltaSeconds}s)`,
                    );
                    syncInFlight = null;
                    return true;
                }

                if (result.reason === "opted_out") {
                    logger.log(
                        "[heartbeat] User opted out of leaderboard, clearing accumulator",
                    );
                    await resetAccumulator();
                    syncInFlight = null;
                    return false;
                }

                logger.warn("[heartbeat] Flush not accepted:", result);
            } catch (e) {
                if (e instanceof ApiError) {
                    if (e.isAuthError() && !authRecoveryAttempted) {
                        logger.warn(
                            "[heartbeat] Auth error, attempting token recovery",
                        );
                        authRecoveryAttempted = true;

                        const storage =
                            await browser.storage.local.get("discord_token");
                        const discordToken = storage.discord_token;
                        if (discordToken && typeof discordToken === "string") {
                            try {
                                await exchangeForBackendToken(discordToken);
                                const newJwt = await backendJwt.getValue();
                                if (newJwt) {
                                    apiClient.setToken(newJwt);
                                    continue; // Retry with new token
                                }
                            } catch (recoveryError) {
                                logger.error(
                                    "[heartbeat] Token recovery failed:",
                                    recoveryError,
                                );
                            }
                        }

                        logger.warn(
                            "[heartbeat] Auth recovery failed, clearing JWT",
                        );
                        await backendJwt.setValue(null);
                        // Restore unsent time (cap at max single flush)
                        const restoreMs = Math.min(
                            remainingMs + sentMs,
                            MAX_DELTA_SECONDS * 1000,
                        );
                        await setAccumulator({ ...acc, pendingMs: restoreMs });
                        syncInFlight = null;
                        return false;
                    }
                    if (e.isAuthError()) {
                        logger.warn(
                            "[heartbeat] Auth error after recovery attempt, clearing JWT",
                        );
                        await backendJwt.setValue(null);
                        const restoreMs = Math.min(
                            remainingMs + sentMs,
                            MAX_DELTA_SECONDS * 1000,
                        );
                        await setAccumulator({ ...acc, pendingMs: restoreMs });
                        syncInFlight = null;
                        return false;
                    }
                    if (e.isRateLimited()) {
                        logger.warn("[heartbeat] Rate limited, will retry");
                    }
                    if (e.isServerError() || e.isNetworkError()) {
                        logger.warn(
                            `[heartbeat] Attempt ${attempt + 1} failed (${reason}): ${e.message}`,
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

        // All retries exhausted - restore unsent time (capped)
        logger.error(
            "[heartbeat] All retries exhausted, restoring pending time",
        );
        const restoreMs = Math.min(
            remainingMs + sentMs,
            MAX_DELTA_SECONDS * 1000,
        );
        await setAccumulator({ ...acc, pendingMs: restoreMs });
        syncInFlight = null;
        return false;
    })();

    return syncInFlight;
}

/**
 * Alarm handler for periodic flush
 */
export async function onHeartbeatAlarm(): Promise<void> {
    await flushWatchTime("alarm", false);
}

/**
 * Create the flush alarm if conditions are met (evaluated dynamically)
 */
async function ensureFlushAlarm(): Promise<void> {
    // Check if we should have the alarm based on current settings
    // This is called from storage watchers which re-evaluate on every change
    const alarm = await browser.alarms.get("leaderboard_heartbeat");

    // We keep the alarm active as long as there's any pending time OR
    // if the user could potentially accumulate time (activityEnabled, leaderboardOptIn, etc.)
    // For simplicity, we always ensure the alarm exists when initHeartbeat is called
    // and let the flush itself check eligibility.
    if (!alarm) {
        try {
            await browser.alarms.create("leaderboard_heartbeat", {
                periodInMinutes: FLUSH_PERIOD_MINUTES,
            });
            logger.log("[heartbeat] Flush alarm created");
        } catch (e) {
            logger.error("[heartbeat] Failed to create flush alarm:", e);
        }
    }
}

/**
 * Initialize heartbeat system - call on startup and when settings change
 */
export async function initHeartbeat(): Promise<void> {
    // Set up watchers for conditions that affect heartbeat eligibility
    const unwatchers = [
        activityEnabled.watch(() => void ensureFlushAlarm()),
        leaderboardOptIn.watch(() => void ensureFlushAlarm()),
        privacyEnabled.watch(() => void ensureFlushAlarm()),
        backendJwt.watch(() => void ensureFlushAlarm()),
        disabledSites.watch(() => void ensureFlushAlarm()),
    ];

    // Initial check - ensure alarm exists
    await ensureFlushAlarm();

    // Store unwatchers for cleanup if needed
    (
        globalThis as { __heartbeatUnwatchers?: (() => void)[] }
    ).__heartbeatUnwatchers = unwatchers;
}

/**
 * Call when playback session starts - resets accumulator and ensures alarm
 */
export async function onSessionStart(siteKey: string): Promise<void> {
    await resetAccumulator();
    // Initialize with the starting siteKey and current time
    const now = Date.now();
    await setAccumulator({
        pendingMs: 0,
        siteKey,
        lastVideoMs: 0,
        lastTickAt: now,
        wasPaused: true, // Start as paused so first unpaused transition works
    });
    await ensureFlushAlarm();
}

/**
 * Call when playback session ends - flushes remaining time with forceSmallBatch
 * For timeout reasons, respect the 10s minimum batch floor to avoid 1-2s requests
 */
export async function onSessionEnd(reason: string): Promise<void> {
    // For timeout (pause/inactivity), don't force small batch - respect MIN_BATCH_SECONDS (10s)
    // For other reasons (explicit stop, episode change, etc.), force flush even if small
    const forceSmallBatch = reason !== "timeout";
    await flushWatchTime(reason, forceSmallBatch);
    await resetAccumulator();
    // Clear alarm if no more sessions
    const acc = await getAccumulator();
    if (acc.pendingMs === 0) {
        try {
            await browser.alarms.clear("leaderboard_heartbeat");
            logger.log("[heartbeat] Flush alarm cleared on session end");
        } catch (e) {
            logger.error("[heartbeat] Failed to clear flush alarm:", e);
        }
    }
}
