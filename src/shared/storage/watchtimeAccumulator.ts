import { storage } from "wxt/utils/storage";
import type { ConfirmedWatchTime } from "@/domains/leaderboard/watchTotals";
import type { TierProgress } from "@/shared/api/types";

export interface WatchTimeAccumulatorData {
    owner?: string;
    /** Keep the balance frozen across worker restarts until consent is resolved. */
    optOutPending?: boolean;
    streamId?: string;
    sequence?: number;
    sendingSeconds?: number;
    sendingBase?: ConfirmedWatchTime;
    failures?: number;
    offlinePending?: boolean;
    serverRetryAt?: number;
    confirmed?: ConfirmedWatchTime;
    tierProgress?: TierProgress;
    retryAfter?: number;
    nextSyncAt?: number;
    pendingMs: number;
    siteKey: string | null;
    lastVideoMs: number | null;
    lastTickAt: number | null;
    wasPaused: boolean;
    lastSyncAt?: number;
    batches?: { siteKey: string; pendingMs: number }[];
}

export const watchTimeAccumulator =
    storage.defineItem<WatchTimeAccumulatorData>(
        "local:watchtime_accumulator",
        {
            fallback: {
                pendingMs: 0,
                siteKey: null,
                lastVideoMs: null,
                lastTickAt: null,
                wasPaused: false,
            },
        },
    );
