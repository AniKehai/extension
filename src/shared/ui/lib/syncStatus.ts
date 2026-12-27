import { recoveryTime } from "@/domains/leaderboard/syncSchedule";
import type { WatchTimeAccumulatorData } from "@/shared/storage";

export function formatPendingTime(seconds: number) {
    return seconds >= 60
        ? `${Math.floor(seconds / 60)}m ${seconds % 60}s`
        : `${seconds}s`;
}

export function syncStatus(
    acc: WatchTimeAccumulatorData | null,
    enabled: boolean,
    online: boolean,
) {
    const seconds = Math.floor((acc?.pendingMs ?? 0) / 1000);
    const state = acc?.optOutPending
        ? "Sharing paused"
        : !enabled
          ? "Sync off"
          : !online
            ? "Offline"
            : !acc
              ? "Checking"
              : acc.failures || acc.offlinePending
                ? "Retrying"
                : seconds
                  ? "Pending"
                  : acc.lastSyncAt
                    ? "Synced"
                    : "No uploads yet";
    return {
        state,
        pending: formatPendingTime(seconds),
        last: acc?.lastSyncAt,
        retryAt: enabled && acc ? recoveryTime(acc) : null,
        warning:
            enabled && (!online || !!acc?.failures || !!acc?.offlinePending),
    };
}
