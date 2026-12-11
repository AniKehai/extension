import { apiClient } from "@/shared/api/client";
import { APPLICATION_ID } from "@/shared/constants";
import { logger } from "@/shared/logger";
import {
    MAX_EPISODE_LENGTH,
    MAX_EPISODE_NAME_LENGTH,
    MAX_STATE_LENGTH,
    MAX_TITLE_LENGTH,
    sanitizeCoverUrl,
    sanitizeString,
} from "@/shared/sanitize";
import { backendJwt } from "@/shared/storage/backendJwt";
import { userStats as userStatsStorage } from "@/shared/storage/leaderboard";
import { leaderboardOptIn } from "@/shared/storage/leaderboardOptIn";
import type { PlaybackState } from "@/shared/types";
import { getAppAssetId, getLargeImageKey } from "./assets";
import { refreshDiscordToken } from "./auth";

type ActivityPayload = PlaybackState & {
    title: string;
    episode: string;
    episodeName?: string;
    coverUrl: string;
    currentMs: number;
    durationMs: number;
    isPaused: boolean;
    showProgress?: boolean;
    activityName?: string;
};

type ReadyChangeCallback = (ready: boolean) => void;

export class DiscordGateway {
    private ws: WebSocket | null = null;
    private token: string | null = null;
    private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
    private isReady = false;
    private isManualDisconnect = false;
    private reconnectAttempts = 0;
    private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
    private lastSentPresenceJson: string | null = null;
    private presenceQueue: Promise<void> = Promise.resolve();
    private seq: number | null = null;
    private cachedActivity: ActivityPayload | null = null;
    private onReadyChange: ReadyChangeCallback | null = null;
    private hadTimestamps = false;

    async connect() {
        this.isManualDisconnect = false;
        this.lastSentPresenceJson = null;
        this.presenceQueue = Promise.resolve();
        this.seq = null;
        this.hadTimestamps = false;

        const storage = await browser.storage.local.get([
            "discord_token",
            "discord_token_expires_at",
        ]);

        let token =
            typeof storage.discord_token === "string"
                ? storage.discord_token
                : null;
        const expiresAt = storage.discord_token_expires_at as
            | number
            | undefined;

        const expiringSoon = !!expiresAt && Date.now() >= expiresAt - 300000;
        if (!token || expiringSoon) {
            token = await refreshDiscordToken();
        }

        this.token = token;

        if (!this.token) {
            return;
        }

        if (
            this.ws &&
            (this.ws.readyState === WebSocket.OPEN ||
                this.ws.readyState === WebSocket.CONNECTING)
        ) {
            logger.log("[Gateway] Already connected or connecting.");
            return;
        }

        const currentWs = new WebSocket(
            "wss://gateway.discord.gg/?v=10&encoding=json",
        );
        this.ws = currentWs;

        currentWs.onopen = () => {
            if (this.ws !== currentWs) return;
            logger.log("[Gateway] Connected to WebSocket");
        };

        currentWs.onmessage = async (event) => {
            if (this.ws !== currentWs) return;
            let payload: {
                op: number;
                t?: string;
                d?: Record<string, unknown>;
                s?: number;
            };
            try {
                payload = JSON.parse(event.data);
            } catch (err) {
                logger.error(
                    "[Gateway] Failed to parse WebSocket message:",
                    err,
                );
                return;
            }
            const { op, t, d, s } = payload;

            if (s !== undefined && s !== null) {
                this.seq = s;
            }

            if (op === 10) {
                const interval = (d?.heartbeat_interval ?? 0) as number;
                this.startHeartbeat(interval);
                this.identify();
            }

            if (op === 11) {
                logger.log("[Gateway] Heartbeat ACK received");
            }

            if (op === 7) {
                logger.warn("[Gateway] Server requested reconnect (op 7)");
                this.disconnect();
                this.connect();
                return;
            }

            if (op === 0 && t === "READY") {
                this.isReady = true;
                this.reconnectAttempts = 0;
                logger.log("[Gateway] Ready and authenticated!");
                this.onReadyChange?.(true);

                if (this.cachedActivity) {
                    this.setActivity(this.cachedActivity);
                }
            }

            if (op === 9) {
                logger.log(
                    "[Gateway] Session Invalidated. Clearing token and backend auth.",
                );
                this.disconnect();
                await backendJwt.setValue(null);
                await userStatsStorage.setValue(null);
                apiClient.setToken(null);
                await leaderboardOptIn.setValue(false);
                await browser.storage.local.remove("discord_token");
            }
        };

        currentWs.onclose = async (event: CloseEvent) => {
            if (this.ws !== currentWs) return;
            const wasReady = this.isReady;
            this.isReady = false;
            this.stopHeartbeat();
            if (wasReady) {
                this.onReadyChange?.(false);
            }

            if (event.code === 4004) {
                logger.warn(
                    "[Gateway] Token expired (4004). Attempting refresh.",
                );
                const newToken = await refreshDiscordToken();
                if (newToken) {
                    this.connect();
                } else {
                    logger.log(
                        "[Gateway] Refresh failed. Clearing access token and backend auth.",
                    );
                    await backendJwt.setValue(null);
                    await userStatsStorage.setValue(null);
                    apiClient.setToken(null);
                    await leaderboardOptIn.setValue(false);
                    await browser.storage.local.remove("discord_token");
                }
                return;
            }

            if (!this.isManualDisconnect) {
                const backoff = Math.min(
                    1000 * 2 ** this.reconnectAttempts,
                    30000,
                );
                this.reconnectAttempts++;
                logger.warn(`[Gateway] Reconnecting in ${backoff / 1000}s...`);
                this.reconnectTimeout = setTimeout(
                    () => this.connect(),
                    backoff,
                );
            }
        };
    }

    private startHeartbeat(interval: number) {
        this.stopHeartbeat();
        this.heartbeatInterval = setInterval(() => {
            if (this.ws?.readyState === WebSocket.OPEN) {
                this.ws.send(JSON.stringify({ op: 1, d: this.seq }));
            }
        }, interval);
    }

    private stopHeartbeat() {
        if (this.heartbeatInterval) {
            clearInterval(this.heartbeatInterval);
            this.heartbeatInterval = null;
        }
    }

    private identify() {
        const userAgent = navigator.userAgent.toLowerCase();
        let currentOs = "windows";
        if (userAgent.includes("android")) currentOs = "android";
        else if (userAgent.includes("iphone") || userAgent.includes("ipad"))
            currentOs = "ios";
        else if (userAgent.includes("mac")) currentOs = "macos";
        else if (userAgent.includes("linux")) currentOs = "linux";

        this.ws?.send(
            JSON.stringify({
                op: 2,
                d: {
                    token: `Bearer ${this.token}`,
                    properties: {
                        $os: currentOs,
                        $browser: import.meta.env.BROWSER || "chrome",
                        $device: "pc",
                    },
                },
            }),
        );
    }

    public setActivity(state: ActivityPayload): Promise<void> {
        // Clear cached activity on STOPPED so reconnecting after an offline stop
        // does not rebroadcast stale "WATCHING" presence.
        if (state.type === "STOPPED") {
            this.cachedActivity = null;
        } else {
            this.cachedActivity = state;
        }
        const next = this.presenceQueue.then(() =>
            this.processSetActivity(state),
        );
        this.presenceQueue = next.catch(() => {});
        return next;
    }

    private async processSetActivity(state: ActivityPayload) {
        if (!this.isReady || !this.ws) return;

        const isStopped = state.type === "STOPPED";

        const title = sanitizeString(state.title, MAX_TITLE_LENGTH);
        const episode = sanitizeString(state.episode, MAX_EPISODE_LENGTH);
        const episodeName = sanitizeString(
            state.episodeName,
            MAX_EPISODE_NAME_LENGTH,
        );
        const coverUrl = sanitizeCoverUrl(state.coverUrl);

        const activityName =
            sanitizeString(state.activityName, MAX_TITLE_LENGTH) || "Anime";

        let largeImage: string | undefined;
        let smallImage: string | undefined;

        if (!isStopped) {
            largeImage = coverUrl
                ? await getLargeImageKey(coverUrl)
                : await getAppAssetId("default_cover");

            smallImage = await getAppAssetId(state.isPaused ? "pause" : "play");

            if (!this.isReady || !this.ws) return;
        }

        let timestamps: { start?: number; end?: number } | undefined;
        if (
            !isStopped &&
            !state.isPaused &&
            state.showProgress !== false &&
            state.currentMs > 0 &&
            state.durationMs > 0
        ) {
            const start = Math.floor(Date.now() - state.currentMs);
            const end = Math.floor(start + state.durationMs);
            timestamps = { start, end };
        }

        const presenceState = (
            episode + (episodeName ? `: ${episodeName}` : "")
        ).slice(0, MAX_STATE_LENGTH);

        const activity: Record<string, unknown> = {
            name: activityName,
            type: 3,
            application_id: APPLICATION_ID,
            details: title,
            state: presenceState,
            timestamps,
            assets: {
                large_image: largeImage,
                large_text: title,
                small_image: smallImage,
                small_text: state.isPaused ? "paused" : "playing",
            },
        };

        const payload = {
            op: 3,
            d: {
                since: null,
                activities: isStopped ? [] : [activity],
                status: "online",
                afk: false,
            },
        };

        const serializedPayload = JSON.stringify(payload);
        if (this.lastSentPresenceJson === serializedPayload) {
            logger.log(
                "[Gateway] Detected duplicate payload! Skipping update.",
            );
            return;
        }

        // Clear the old timer when progress is disabled during playback.
        // A pause replaces the activity directly so Discord keeps it visible.
        if (
            !isStopped &&
            !state.isPaused &&
            this.hadTimestamps &&
            timestamps === undefined &&
            this.ws.readyState === WebSocket.OPEN
        ) {
            const clearPayload = {
                op: 3,
                d: {
                    since: null,
                    activities: [],
                    status: "online",
                    afk: false,
                },
            };
            this.ws.send(JSON.stringify(clearPayload));
            logger.log("[Gateway] Sent clear payload to remove timestamps");
        }

        this.lastSentPresenceJson = serializedPayload;
        this.hadTimestamps = !isStopped && timestamps !== undefined;

        logger.log("[Gateway] Sending presence payload:", () =>
            JSON.stringify(payload, null, 2),
        );
        if (
            !this.isReady ||
            !this.ws ||
            this.ws.readyState !== WebSocket.OPEN
        ) {
            logger.warn("[Gateway] WebSocket not ready, skipping send");
            return;
        }
        this.ws.send(serializedPayload);
    }

    public disconnect() {
        this.isManualDisconnect = true;
        const wasReady = this.isReady;
        this.isReady = false;
        this.stopHeartbeat();
        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
            this.reconnectTimeout = null;
        }
        this.lastSentPresenceJson = null;
        this.presenceQueue = Promise.resolve();
        this.hadTimestamps = false;
        this.ws?.close();
        this.ws = null;
        if (wasReady) {
            this.onReadyChange?.(false);
        }
    }

    public isConnected(): boolean {
        return this.isReady;
    }

    public setReadyChangeCallback(callback: ReadyChangeCallback | null): void {
        this.onReadyChange = callback;
    }
}
