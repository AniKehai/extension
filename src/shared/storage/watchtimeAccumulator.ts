import { storage } from "wxt/utils/storage";

export interface WatchTimeAccumulatorData {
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
        "session:watchtime_accumulator",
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
