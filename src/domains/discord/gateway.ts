import { logger } from "@/shared/logger";
import type { ActivityPayload } from "./activity";
import { PresenceQueue } from "./presenceQueue";
import { clearDiscordSession, refreshDiscordToken } from "./tokens";

type ReadyChangeCallback = (ready: boolean) => void;

export class DiscordGateway {
    private ws: WebSocket | null = null;
    private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
    private isReady = false;
    private reconnectAttempts = 0;
    private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
    private readonly presence = new PresenceQueue();
    private seq: number | null = null;
    private onReadyChange: ReadyChangeCallback | null = null;

    private connecting: Promise<void> | null = null;
    private connectionGeneration = 0;

    connect(): Promise<void> {
        if (this.connecting) return this.connecting;
        const generation = this.connectionGeneration;
        this.connecting = this.openConnection(generation).finally(() => {
            if (generation === this.connectionGeneration)
                this.connecting = null;
        });
        return this.connecting;
    }

    private async openConnection(generation: number) {
        if (
            this.ws &&
            (this.ws.readyState === WebSocket.OPEN ||
                this.ws.readyState === WebSocket.CONNECTING)
        ) {
            logger.log("[Gateway] Already connected or connecting.");
            return;
        }

        this.seq = null;
        if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
        this.reconnectTimeout = null;

        const storage = await browser.storage.local.get([
            "discord_token",
            "discord_token_expires_at",
        ]);

        if (generation !== this.connectionGeneration) return;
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

        if (generation !== this.connectionGeneration) return;
        if (!token) return;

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
                const interval = d?.heartbeat_interval;
                if (
                    typeof interval !== "number" ||
                    !Number.isFinite(interval) ||
                    interval < 1000
                ) {
                    currentWs.close();
                    return;
                }
                this.startHeartbeat(interval);
                this.identify(token);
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

                this.presence.attach(currentWs);
            }

            if (op === 9) {
                logger.log(
                    "[Gateway] Session Invalidated. Clearing token and backend auth.",
                );
                this.disconnect(true);
                await clearDiscordSession(["discord_token"]);
            }
        };

        currentWs.onclose = async (event: CloseEvent) => {
            if (this.ws !== currentWs) return;
            const wasReady = this.isReady;
            this.isReady = false;
            this.stopHeartbeat();
            this.presence.detach();
            if (wasReady) {
                this.onReadyChange?.(false);
            }

            if (event.code === 4004) {
                logger.warn(
                    "[Gateway] Token expired (4004). Attempting refresh.",
                );
                const newToken = await refreshDiscordToken();
                if (
                    this.ws !== currentWs ||
                    generation !== this.connectionGeneration
                )
                    return;
                if (newToken) {
                    await this.connect();
                    return;
                }
                const current = await browser.storage.local.get([
                    "discord_token",
                    "discord_refresh_token",
                ]);
                if (
                    this.ws !== currentWs ||
                    generation !== this.connectionGeneration
                )
                    return;
                if (!current.discord_token || !current.discord_refresh_token) {
                    this.disconnect(true);
                    if (current.discord_token === token)
                        await clearDiscordSession(["discord_token"]);
                    return;
                }
            }

            const backoff = Math.min(1000 * 2 ** this.reconnectAttempts, 30000);
            this.reconnectAttempts++;
            logger.warn(`[Gateway] Reconnecting in ${backoff / 1000}s...`);
            this.reconnectTimeout = setTimeout(() => this.connect(), backoff);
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

    private identify(token: string) {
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
                    token: `Bearer ${token}`,
                    properties: {
                        $os: currentOs,
                        $browser: import.meta.env.BROWSER || "chrome",
                        $device: "pc",
                    },
                },
            }),
        );
    }

    public setActivity(state: ActivityPayload) {
        return this.presence.setActivity(state);
    }

    public disconnect(forgetActivity = false) {
        this.connectionGeneration++;
        this.connecting = null;

        const wasReady = this.isReady;
        this.isReady = false;
        this.stopHeartbeat();
        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
            this.reconnectTimeout = null;
        }
        this.presence.detach(forgetActivity);
        this.ws?.close();
        this.ws = null;
        if (wasReady) {
            this.onReadyChange?.(false);
        }
    }

    public hasSentActivity(): boolean {
        return this.isReady && this.presence.hasSentActivity();
    }

    public isConnected(): boolean {
        return this.isReady;
    }

    public setReadyChangeCallback(callback: ReadyChangeCallback | null): void {
        this.onReadyChange = callback;
    }
}
