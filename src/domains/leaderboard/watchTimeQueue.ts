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
