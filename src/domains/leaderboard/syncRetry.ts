import { readSessionStatus } from "@/shared/api/sessionStatus";
import { leaderboardOptIn, watchTimeAccumulator } from "@/shared/storage";
import { isSavingParticipation } from "./client";
import { updateFlushAlarm } from "./syncAlarm";
import { recoveryTime } from "./syncSchedule";
import { getOwner, serializeWatchTime } from "./watchTimeQueue";

export function recoverWatchTime(reason: "online" | "manual" = "online") {
    return serializeWatchTime(async () => {
        const acc = await watchTimeAccumulator.getValue();
        const allowedAt = recoveryTime(acc);
        if (allowedAt === null || (reason === "online" && !acc.offlinePending))
            return "No failed upload to retry.";
        if (globalThis.navigator?.onLine === false)
            return "Reconnect to the internet to retry.";

        const session = await readSessionStatus();
        const now = Date.now();
        if (now < Math.max(allowedAt, session.retryAt))
            return "Please wait for the retry cooldown.";
        if (
            !session.signedIn ||
            !acc.owner ||
            acc.owner !== (await getOwner()) ||
            !(await leaderboardOptIn.getValue()) ||
            isSavingParticipation()
        )
            return "Check your account and leaderboard settings.";

        // Share the cooldown across reconnects, popup clicks and worker restarts.
        await watchTimeAccumulator.setValue({
            ...acc,
            retryAfter: 0,
            recoveryAfter: now + 60_000,
        });
        await updateFlushAlarm("retry");
        const after = await watchTimeAccumulator.getValue();
        if (after.owner !== acc.owner)
            return "Check your leaderboard settings.";
        return after.sequence === (acc.sequence ?? 1) + 1
            ? "Watch time uploaded."
            : "Still pending. Automatic retry is scheduled.";
    });
}
