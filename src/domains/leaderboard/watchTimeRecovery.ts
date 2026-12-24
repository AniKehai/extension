import {
    type WatchTimeAccumulatorData,
    watchTimeAccumulator,
} from "@/shared/storage";
import { getOwner, resetBaseline } from "./watchTimeQueue";

// Runs on the watch-time queue. A lost login suspends a balance, while a
// confirmed opt-out discards only the signed-in account's balance.
export async function reconcileWatchTime() {
    const session = await browser.storage.local.get([
        "watch_owner",
        "discord_token",
        "backend_jwt",
        "leaderboard_opt_in",
        "watchtime_recovery",
    ]);
    const authenticated = !!session.discord_token && !!session.backend_jwt;
    if (session.discord_token && !authenticated) return;
    const owner =
        session.watch_owner ?? (authenticated ? await getOwner() : undefined);
    if (typeof owner !== "string" || !owner) return;

    const saved = (session.watchtime_recovery ?? {}) as Record<
        string,
        WatchTimeAccumulatorData
    >;
    const active = await watchTimeAccumulator.getValue();
    const suspend = !authenticated || active.owner !== owner;
    const returning = authenticated && Object.hasOwn(saved, owner);
    const optedOut = authenticated && session.leaderboard_opt_in === false;
    if (!returning && !(active.owner && (suspend || optedOut))) return;

    if (suspend && active.owner && active.pendingMs > 0)
        saved[active.owner] = resetBaseline(active);

    const restored = returning && !optedOut ? saved[owner] : null;
    if (returning) delete saved[owner];

    // Move the frozen upload and its sequence in one write, even if the worker stops.
    await browser.storage.local.set({
        watchtime_accumulator: restored,
        watchtime_recovery: saved,
    });
}
