import { DiscordGateway } from "@/domains/discord";
import { onSessionEnd } from "@/domains/leaderboard";
import {
    clearAnimeState,
    getRawState,
    hasActiveSession,
} from "@/domains/playback";
import {
    CHECK_ACTIVITY_INTERVAL,
    RESET_ACTIVITY_TIMEOUT,
} from "@/shared/constants";
import { logger } from "@/shared/logger";
import {
    activityEnabled,
    currentAnimeState,
    disabledSites,
    isGatewayReady,
    privacyEnabled,
    showEpisodeTitle,
    showProgressBar,
    titleAsActivityName,
} from "@/shared/storage";
import { buildResolvedPayload } from "./presencePayload";

export const gateway = new DiscordGateway();

let publishPresenceQueue: Promise<void> = Promise.resolve();

export let activityTimeout: ReturnType<typeof setTimeout> | null = null;

// Keep enough metadata to restore presence when the player resumes.
export let timedOutSession: ReturnType<typeof getRawState> | null = null;

export function isTrackedTab(tabId: number): boolean {
    return getRawState().tabId === tabId || timedOutSession?.tabId === tabId;
}

/**
 * Initializes the Discord gateway with the ready state callback.
 * Resets isGatewayReady to false and wires up the onReadyChange callback.
 */
export async function initGateway(): Promise<void> {
    await isGatewayReady.setValue(false);
    gateway.setReadyChangeCallback((ready) => {
        void isGatewayReady.setValue(ready);
    });
}

export const authState = {
    isLoggingOut: false,
};

export const settingsState = {
    resetActivityTimeout: RESET_ACTIVITY_TIMEOUT,
    checkActivityInterval: CHECK_ACTIVITY_INTERVAL,
};

export const settingsReady = browser.storage.local
    .get(["reset_activity_timeout", "check_activity_interval"])
    .then((storage) => {
        if (typeof storage.reset_activity_timeout === "number") {
            settingsState.resetActivityTimeout = storage.reset_activity_timeout;
        }
        if (typeof storage.check_activity_interval === "number") {
            settingsState.checkActivityInterval =
                storage.check_activity_interval;
        }
    });

export function setupCustomizationWatchers(): void {
    const _watchers = [
        activityEnabled.watch(() =>
            publishPresence("customization/activityEnabled"),
        ),
        showEpisodeTitle.watch(() =>
            publishPresence("customization/showEpisodeTitle"),
        ),
        showProgressBar.watch(() =>
            publishPresence("customization/showProgressBar"),
        ),
        titleAsActivityName.watch(() =>
            publishPresence("customization/titleAsActivityName"),
        ),
        privacyEnabled.watch(() =>
            publishPresence("customization/privacyEnabled"),
        ),
        disabledSites.watch(async (newDisabled) => {
            const disabledSet = new Set(newDisabled ?? []);
            if (hasActiveSession()) {
                const rawState = getRawState();
                if (rawState.siteKey && disabledSet.has(rawState.siteKey)) {
                    clearActivityTimeout();
                    await clearPresence("site_disabled");
                }
            }
        }),
    ];
}
export function clearPlaybackSession(): void {
    clearActivityTimeout();
    timedOutSession = null;
    clearAnimeState();
}

async function performClearPresence(context: string): Promise<void> {
    const session = getRawState();
    clearPlaybackSession();
    if (context === "timeout" && session.title) timedOutSession = session;
    void onSessionEnd(context);

    if (gateway.isConnected()) {
        try {
            await gateway.setActivity({
                type: "STOPPED",
                title: "",
                episode: "",
                coverUrl: "",
                currentMs: 0,
                durationMs: 0,
                isPaused: true,
            });
        } catch (err) {
            logger.error(`[${context}]`, err);
        }
    }
    await currentAnimeState.setValue(null);
}

export async function publishPresence(context: string): Promise<void> {
    // Serialize presence updates through a promise queue to prevent
    // out-of-order TIME_UPDATE/INFO_UPDATE from overwriting customization changes.
    const next = publishPresenceQueue.then(async () => {
        if (!hasActiveSession()) return;

        const activityEnabledValue = await activityEnabled.getValue();
        if (!activityEnabledValue) {
            await performClearPresence("activity_disabled");
            return;
        }

        const rawState = getRawState();
        const resolvedPayload = await buildResolvedPayload(rawState);
        if (!resolvedPayload) {
            await performClearPresence("no_resolved_payload");
            return;
        }

        // Re-check session validity after async buildResolvedPayload to prevent
        // races where session was cleared while building the payload.
        if (!hasActiveSession()) {
            await performClearPresence("session_cleared_during_build");
            return;
        }

        try {
            await gateway.setActivity({
                type: resolvedPayload.isPaused ? "PAUSED" : "WATCHING",
                ...resolvedPayload,
            });
        } catch (err) {
            logger.error(`[${context}]`, err);
        }

        await currentAnimeState.setValue(resolvedPayload);
    });

    publishPresenceQueue = next.catch(() => {});
    return next;
}

export async function clearPresence(
    context: string,
    expectedTimeout?: ReturnType<typeof setTimeout>,
): Promise<void> {
    // Serialize through the same queue as publishPresence to prevent races
    const next = publishPresenceQueue.then(async () => {
        if (
            expectedTimeout !== undefined &&
            activityTimeout !== expectedTimeout
        )
            return;
        await performClearPresence(context);
    });

    publishPresenceQueue = next.catch(() => {});
    return next;
}

export function resetActivityTimeout(): void {
    if (activityTimeout) clearTimeout(activityTimeout);
    const timeout = setTimeout(() => {
        void clearPresence("timeout", timeout).catch((error: unknown) => {
            logger.error("[presence timeout]", error);
        });
    }, settingsState.resetActivityTimeout * 1000);
    activityTimeout = timeout;
}

export function clearActivityTimeout(): void {
    if (activityTimeout) clearTimeout(activityTimeout);
    activityTimeout = null;
}

export function forgetTimedOutSession(): void {
    timedOutSession = null;
}
