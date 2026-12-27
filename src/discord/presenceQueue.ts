import { logger } from "@/shared/logger";
import { type ActivityPayload, buildActivity } from "./activity";

export class PresenceQueue {
    private ws: WebSocket | null = null;
    private sentActivity = false;
    private lastSentPresenceJson: string | null = null;
    private presenceQueue: Promise<void> = Promise.resolve();
    private hadTimestamps = false;
    private cachedActivity: ActivityPayload | null = null;

    attach(socket: WebSocket) {
        this.ws = socket;
        if (this.cachedActivity)
            void this.setActivity(this.cachedActivity).catch((error) =>
                logger.warn("[Gateway] Restore failed", error),
            );
    }

    detach(forgetActivity = false) {
        this.ws = null;
        this.sentActivity = false;
        this.lastSentPresenceJson = null;
        this.presenceQueue = Promise.resolve();
        this.hadTimestamps = false;
        if (forgetActivity) this.cachedActivity = null;
    }

    hasSentActivity() {
        return this.sentActivity;
    }

    public setActivity(state: ActivityPayload): Promise<void> {
        this.cachedActivity = state.type === "STOPPED" ? null : state;
        const next = this.presenceQueue.then(() =>
            this.processSetActivity(state),
        );
        this.presenceQueue = next.catch(() => {});
        return next;
    }

    private async processSetActivity(state: ActivityPayload) {
        if (!this.ws) return;

        const socket = this.ws;
        const expected = state.type === "STOPPED" ? null : state;
        if (this.cachedActivity !== expected) return;
        const { payload, timestamps, isStopped } = await buildActivity(state);
        if (this.ws !== socket || this.cachedActivity !== expected) return;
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

        if (socket.readyState !== WebSocket.OPEN) return;
        socket.send(serializedPayload);
        this.sentActivity = !isStopped;
        this.lastSentPresenceJson = serializedPayload;
        this.hadTimestamps = !isStopped && timestamps !== undefined;
    }
}
