import { DiscordGateway } from "@/discord";
import { onSessionEnd } from "@/leaderboard/heartbeat";
import { logger } from "@/lib/logger";
import {
    activityEnabled,
    currentAnimeState,
    disabledSites,
    isGatewayReady,
    privacyEnabled,
    showEpisodeTitle,
    showProgressBar,
    titleAsActivityName,
} from "@/lib/storage";
import type { AnimeState } from "@/lib/types";
import { CHECK_ACTIVITY_INTERVAL, RESET_ACTIVITY_TIMEOUT } from "@/lib/utils";
import { clearAnimeState, getRawState, hasActiveSession } from "@/playback";
import { buildResolvedPayload } from "./presencePayload";

export const gateway = new DiscordGateway();

// The gateway serializes sends. Slow metadata lookups must not block newer events.
let presenceRevision = 0;
let coverRequests = new AbortController();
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

export function isTrackedTab(tabId: number): boolean {
    return getRawState().tabId === tabId;
}

export async function initGateway(): Promise<void> {
    // A restarted worker has no tab ownership until the first fresh player sample.
    await Promise.all([
        isGatewayReady.setValue(false),
        saveSnapshot(presenceRevision, null),
    ]);
    gateway.setReadyChangeCallback((ready) => {
        if (ready) expireMissingPlayer();
        void isGatewayReady.setValue(ready);
    });
}

export const authState = {
    isLoggingOut: false,
    playbackSession: undefined as string | null | undefined,
};

function newSession(token: unknown) {
    return typeof token === "string" && token ? crypto.randomUUID() : null;
}

export function watchPlaybackSession(onChange: () => void) {
    browser.storage.onChanged.addListener((changes, area) => {
        const token = changes.discord_token;
        if (area !== "local" || !token || token.oldValue === token.newValue)
            return;

        // Only an opaque generation reaches content scripts. Late messages from
        // a previous login must never be attributed to its replacement.
        authState.playbackSession = newSession(token.newValue);
        if (token.oldValue || !authState.playbackSession) {
            gateway.disconnect(true);
            void clearPresence(
                authState.isLoggingOut ? "logout" : "credentials_changed",
            );
            if (authState.playbackSession) {
                void gateway
                    .connect()
                    .catch((error) =>
                        logger.warn("[gateway] reconnect failed", error),
                    );
            }
        }
        onChange();
    });
}

export const settingsState = {
    resetActivityTimeout: RESET_ACTIVITY_TIMEOUT,
    checkActivityInterval: CHECK_ACTIVITY_INTERVAL,
};

export const settingsReady = browser.storage.local
    .get(["reset_activity_timeout", "check_activity_interval", "discord_token"])
    .then((storage) => {
        if (authState.playbackSession === undefined)
            authState.playbackSession = newSession(storage.discord_token);
        if (typeof storage.reset_activity_timeout === "number") {
            settingsState.resetActivityTimeout = storage.reset_activity_timeout;
        }
        if (typeof storage.check_activity_interval === "number") {
            settingsState.checkActivityInterval =
                storage.check_activity_interval;
        }
    });

export function setupCustomizationWatchers(): void {
    activityEnabled.watch((enabled) =>
        enabled
            ? publishPresence("customization/activityEnabled")
            : clearPresence("activity_disabled"),
    );
    showEpisodeTitle.watch(() =>
        publishPresence("customization/showEpisodeTitle"),
    );
    showProgressBar.watch(() =>
        publishPresence("customization/showProgressBar"),
    );
    titleAsActivityName.watch(() =>
        publishPresence("customization/titleAsActivityName"),
    );
    privacyEnabled.watch(() => publishPresence("customization/privacyEnabled"));
    disabledSites.watch(async (newDisabled) => {
        const disabledSet = new Set(newDisabled ?? []);
        if (hasActiveSession()) {
            const rawState = getRawState();
            if (rawState.siteKey && disabledSet.has(rawState.siteKey)) {
                clearActivityTimeout();
                await clearPresence("site_disabled");
            }
        }
    });
}

let playerTimer: ReturnType<typeof setTimeout> | undefined;
let playerDeadline = 0;

export function playerGraceMs() {
    return Math.max(15_000, settingsState.checkActivityInterval * 3000);
}

export function markPlayerSample(sampledAt: number) {
    clearTimeout(playerTimer);
    playerDeadline = sampledAt + playerGraceMs();
    const timer = setTimeout(
        () => {
            if (playerTimer === timer) void clearPresence("player_missing");
        },
        Math.max(0, playerDeadline - Date.now()),
    );
    playerTimer = timer;
}

export function expireMissingPlayer() {
    if (playerDeadline && Date.now() >= playerDeadline)
        void clearPresence("player_missing");
}

function clearPlaybackSession(): Promise<void> {
    clearTimeout(playerTimer);
    playerTimer = undefined;
    playerDeadline = 0;
    coverRequests.abort();
    coverRequests = new AbortController();
    presenceRevision++;
    clearActivityTimeout();
    clearAnimeState();
    return saveSnapshot(presenceRevision, null);
}

export async function clearPresence(
    context: string,
    expectedTimeout?: ReturnType<typeof setTimeout>,
): Promise<void> {
    if (expectedTimeout !== undefined && activityTimeout !== expectedTimeout)
        return;
    const cleared = clearPlaybackSession();
    if (context !== "logout") void onSessionEnd(context);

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
    expireMissingPlayer();
    if (
        !authState.playbackSession ||
        !hasActiveSession() ||
        authState.isLoggingOut
    )
        return;
    const revision = ++presenceRevision;
    const enabled = await activityEnabled.getValue();
    if (revision !== presenceRevision || authState.isLoggingOut) return;
    if (!enabled) return clearPresence("activity_disabled");

    const resolvedPayload = await buildResolvedPayload(
        getRawState(),
        coverRequests.signal,
    );
    if (revision !== presenceRevision || authState.isLoggingOut) return;
    if (!resolvedPayload) return clearPresence("no_resolved_payload");

    // Publish the popup snapshot before waiting on Discord.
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
