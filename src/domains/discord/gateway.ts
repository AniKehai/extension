import { logger } from "@/shared/logger";
import type { ActivityPayload } from "./activity";
import { startHeartbeat } from "./gatewayHeartbeat";
import { PresenceQueue } from "./presenceQueue";
import { clearDiscordSession, refreshDiscordToken } from "./tokens";

const GATEWAY = "wss://gateway.discord.gg";
type Resume = { token: string; sessionId: string; seq: number };
type ReadyChangeCallback = (ready: boolean) => void;

export class DiscordGateway {
    private ws: WebSocket | null = null;
    private heartbeat: ReturnType<typeof startHeartbeat> | null = null;
    private isReady = false;
    private reconnectAttempts = 0;
    private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
    private readonly presence = new PresenceQueue();
    private resume: Resume | null = null;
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
        if (!token) {
            const current = await browser.storage.local.get(
                "discord_refresh_token",
            );
            if (generation !== this.connectionGeneration) return;
            if (current.discord_refresh_token) this.scheduleReconnect();
            else this.disconnect(true);
            return;
        }

        const resume = this.resume?.token === token ? this.resume : null;
        this.resume = null;
        let seq = resume?.seq ?? null;
        let sessionId = resume?.sessionId;
        const currentWs = new WebSocket(`${GATEWAY}/?v=10&encoding=json`);
        this.ws = currentWs;

        const reconnect = (canResume: boolean) => {
            if (this.ws !== currentWs) return;
            // Normal close codes invalidate the session we want to resume.
            this.disconnect(false, canResume ? 4000 : undefined);
            if (canResume && sessionId && seq !== null)
                this.resume = { token, sessionId, seq };
            this.scheduleReconnect();
        };

        currentWs.onopen = () => {
            if (this.ws !== currentWs) return;
            logger.log("[Gateway] Connected to WebSocket");
        };

        currentWs.onmessage = (event) => {
            if (this.ws !== currentWs) return;
            let payload: {
                op: number;
                t?: string;
                d?: Record<string, unknown> | boolean;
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
            const data = typeof d === "object" ? d : null;

            if (op === 0 && typeof s === "number") seq = s;

            if (op === 10) {
                const interval = data?.heartbeat_interval;
                if (
                    typeof interval !== "number" ||
                    !Number.isFinite(interval) ||
                    interval < 1000 ||
                    interval > 2_147_483_647
                ) {
                    currentWs.close();
                    return;
                }
                if (this.heartbeat) return;
                this.heartbeat = startHeartbeat(
                    currentWs,
                    interval,
                    () => seq,
                    () => {
                        logger.warn(
                            "[Gateway] Heartbeat failed, reconnecting.",
                        );
                        reconnect(true);
                    },
                );
                if (resume) {
                    currentWs.send(
                        JSON.stringify({
                            op: 6,
                            d: {
                                token: `Bearer ${token}`,
                                session_id: resume.sessionId,
                                seq: resume.seq,
                            },
                        }),
                    );
                } else {
                    this.identify(token);
                }
            }

            if (op === 1) this.heartbeat?.send();
            if (op === 11) this.heartbeat?.acknowledge();

            if (op === 7) {
                logger.warn("[Gateway] Server requested reconnect (op 7)");
                reconnect(true);
                return;
            }

            if (op === 0 && (t === "READY" || t === "RESUMED")) {
                if (t === "READY") {
                    // Only resume on the Discord origin allowed by the manifest.
                    sessionId =
                        typeof data?.session_id === "string" &&
                        (data.resume_gateway_url === GATEWAY ||
                            data.resume_gateway_url === `${GATEWAY}/`)
                            ? data.session_id
                            : undefined;
                }
                this.isReady = true;
                this.reconnectAttempts = 0;
                logger.log("[Gateway] Ready and authenticated!");
                this.onReadyChange?.(true);

                this.presence.attach(currentWs);
            }

            if (op === 9) {
                // An invalid Gateway session does not revoke OAuth or leaderboard consent.
                reconnect(d === true);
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

            this.scheduleReconnect();
        };
    }

    private scheduleReconnect() {
        if (this.reconnectTimeout) return;
        const backoff = Math.min(
            1000 * 2 ** this.reconnectAttempts++ + Math.random() * 1000,
            30000,
        );
        this.reconnectTimeout = setTimeout(() => this.connect(), backoff);
    }

    private stopHeartbeat() {
        this.heartbeat?.stop();
        this.heartbeat = null;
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

    public disconnect(forgetActivity = false, closeCode?: number) {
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
        this.resume = null;
        if (forgetActivity) this.reconnectAttempts = 0;
        const socket = this.ws;
        this.ws = null;
        socket?.close(closeCode);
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
