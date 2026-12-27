import { userStats, watchTimeAccumulator } from "@/shared/storage";
import { deadline, SYNC_MS } from "./syncSchedule";
import { flushPending } from "./syncUpload";

const ALARM_NAME = "leaderboard_heartbeat";
export async function updateFlushAlarm(
    reason: "deadline" | "logout" | "retry" = "deadline",
): Promise<void> {
    let acc = await watchTimeAccumulator.getValue();
    const existing = await browser.alarms.get(ALARM_NAME);
    if (acc.optOutPending || acc.pendingMs < 1000) {
        if (existing) await browser.alarms.clear(ALARM_NAME);
        return;
    }
    // Seed the first batch from the existing account cache. Ignore older
    // snapshots and never mix accounts or change a frozen request.
    const cached = await userStats.getValue();
    const tier = cached?.tierProgress;
    if (
        tier &&
        cached.user.discordId === acc.owner &&
        acc.sendingSeconds === undefined &&
        tier.totalSeconds >= (acc.confirmed?.seconds.allTime ?? 0) &&
        tier.totalSeconds > (acc.tierProgress?.totalSeconds ?? -1)
    ) {
        acc = { ...acc, tierProgress: tier };
        await watchTimeAccumulator.setValue(acc);
    }
    const now = Date.now();
    // Preserve an earlier scheduled alarm when upgrading from periodic sync.
    const savedDeadline = acc.nextSyncAt;
    if (acc.nextSyncAt === undefined && existing?.periodInMinutes) {
        acc = { ...acc, nextSyncAt: existing.scheduledTime };
    }
    let when = deadline(acc, now);
    if (when <= now || reason !== "deadline") {
        // Leave a recovery alarm in place if the worker stops mid-request.
        await browser.alarms.create(ALARM_NAME, { when: now + SYNC_MS });
        await flushPending(reason);
        acc = await watchTimeAccumulator.getValue();
        if (acc.optOutPending || acc.pendingMs < 1000) {
            await browser.alarms.clear(ALARM_NAME);
            return;
        }
        const after = Date.now();
        when = deadline(acc, after);
        // Offline or missing account data must not cause a tight retry loop.
        if (when <= after) {
            when = after + SYNC_MS;
            acc = { ...acc, retryAfter: when };
        }
        await watchTimeAccumulator.setValue({ ...acc, nextSyncAt: when });
        await browser.alarms.create(ALARM_NAME, { when });
        return;
    }
    if (savedDeadline !== when)
        await watchTimeAccumulator.setValue({ ...acc, nextSyncAt: when });
    if (existing?.periodInMinutes || existing?.scheduledTime !== when) {
        await browser.alarms.create(ALARM_NAME, { when });
    }
}
