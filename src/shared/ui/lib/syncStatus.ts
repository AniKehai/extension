import type { WatchTimeAccumulatorData } from "@/shared/storage";

export function syncStatus(
    acc: WatchTimeAccumulatorData | null,
    enabled: boolean,
    online: boolean,
) {
    const seconds = Math.floor((acc?.pendingMs ?? 0) / 1000);
    const pending =
        seconds >= 60
            ? `${Math.floor(seconds / 60)}m ${seconds % 60}s`
            : `${seconds}s`;
    const state = !enabled
        ? "Sync off"
        : !online
          ? "Offline"
          : !acc
            ? "Checking"
            : acc.failures
              ? "Retrying"
              : seconds
                ? "Pending"
                : acc.lastSyncAt
                  ? "Synced"
                  : "No uploads yet";
    const label = enabled && seconds ? `${state} · ${pending}` : state;
    return {
        state,
        label: state === "No uploads yet" ? null : label,
        pending,
        last: acc?.lastSyncAt,
        warning: enabled && (!online || !!acc?.failures),
    };
}
