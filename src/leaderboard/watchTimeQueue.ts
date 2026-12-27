import { logger } from "@/shared/logger";
import {
    leaderboardOptIn,
    userStats,
    type WatchTimeAccumulatorData,
    watchTimeAccumulator,
} from "@/shared/storage";

let queue = Promise.resolve();

// Account changes need the result or error. A failed operation must not block later ticks.
export function serializeWatchTime<T>(operation: () => Promise<T>): Promise<T> {
    const result = queue.then(operation);
    queue = result.then(
        () => {},
        (error: unknown) => logger.error("[watch-time]", error),
    );
    return result;
}

export function enqueue(operation: () => Promise<void>): Promise<void> {
    void serializeWatchTime(operation);
    return queue;
}

export async function getOwner(): Promise<string | undefined> {
    const { watch_owner, discord_user_data } = await browser.storage.local.get([
        "watch_owner",
        "discord_user_data",
    ]);
    if (typeof watch_owner === "string") return watch_owner;
    if (
        discord_user_data &&
        typeof discord_user_data === "object" &&
        "id" in discord_user_data &&
        typeof discord_user_data.id === "string"
    )
        return discord_user_data.id;
    return (await userStats.getValue())?.user.discordId;
}

export function resetBaseline(
    acc: WatchTimeAccumulatorData,
): WatchTimeAccumulatorData {
    return {
        ...acc,
        siteKey: null,
        lastTickAt: null,
        lastVideoMs: null,
        wasPaused: true,
    };
}

export function setOptOutPending(pending: boolean, token: string) {
    return serializeWatchTime(async () => {
        const acc = await watchTimeAccumulator.getValue();
        if (!pending && !acc.optOutPending) return;
        if (pending && !(await leaderboardOptIn.getValue())) return;
        const owner = await getOwner();
        const current = await browser.storage.local.get("discord_token");
        if (
            current.discord_token !== token ||
            !owner ||
            (acc.owner && acc.owner !== owner)
        )
            throw new Error("Discord session changed.");
        if (pending && acc.optOutPending) return;
        await watchTimeAccumulator.setValue({
            ...resetBaseline(acc),
            owner,
            optOutPending: pending,
        });
    });
}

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
