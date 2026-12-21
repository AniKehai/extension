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
import type { AnimeState } from "@/shared/types";
import { buildResolvedPayload } from "./presencePayload";

export const gateway = new DiscordGateway();

// The gateway serializes sends. Slow metadata lookups must not block newer events.
let presenceRevision = 0;
let snapshotQueue = Promise.resolve();

// Only serialize local writes. STOPPED must reach the gateway immediately,
// even when an older popup snapshot is still being saved.
function saveSnapshot(
    revision: number,
    snapshot: AnimeState | null,
): Promise<void> {
    snapshotQueue = snapshotQueue
        .then(async () => {
            if (
                snapshot &&
                (revision !== presenceRevision || authState.isLoggingOut)
            )
                return;
            await currentAnimeState.setValue(snapshot);
        })
        .catch((error: unknown) => {
            logger.error("[presence] Failed to save popup state", error);
        });
    return snapshotQueue;
}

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
        activityEnabled.watch((enabled) =>
            enabled
                ? publishPresence("customization/activityEnabled")
                : clearPresence("activity_disabled"),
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

export function clearPlaybackSession(): Promise<void> {
    presenceRevision++;
    clearActivityTimeout();
    timedOutSession = null;
    clearAnimeState();
    return saveSnapshot(presenceRevision, null);
}

export async function clearPresence(
    context: string,
    expectedTimeout?: ReturnType<typeof setTimeout>,
): Promise<void> {
    if (expectedTimeout !== undefined && activityTimeout !== expectedTimeout)
        return;
    const session = getRawState();
    const cleared = clearPlaybackSession();
    if (context === "timeout" && session.title) timedOutSession = session;
    void onSessionEnd(context);

    // STOPPED also invalidates the gateway's offline reconnect cache.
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
    await cleared;
}

export async function publishPresence(context: string): Promise<void> {
    if (!hasActiveSession() || authState.isLoggingOut) return;
    const revision = ++presenceRevision;
    const enabled = await activityEnabled.getValue();
    if (revision !== presenceRevision) return;
    if (!enabled) return clearPresence("activity_disabled");

    const resolvedPayload = await buildResolvedPayload(getRawState());
    if (revision !== presenceRevision || authState.isLoggingOut) return;
    if (!resolvedPayload) return clearPresence("no_resolved_payload");

    // The popup reads the resolved Now Playing state from session storage.
    // Publish it before waiting on the Discord gateway so slow or throttled
    // presence updates cannot freeze the card's time and play/pause state.
    await saveSnapshot(revision, resolvedPayload);
    if (
        revision !== presenceRevision ||
        authState.isLoggingOut ||
        !hasActiveSession()
    )
        return;

    try {
        await gateway.setActivity({
            type: resolvedPayload.isPaused ? "PAUSED" : "WATCHING",
            ...resolvedPayload,
        });
    } catch (err) {
        logger.error(`[${context}]`, err);
    }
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
