import { getBackendToken } from "@/discord/backendSession";
import {
    ApiError,
    apiClient,
    type LeaderboardPeriod,
    type LeaderboardQueryParams,
    type LeaderboardResponse,
    safeApiCall,
    type UserStatsResponse,
} from "@/lib/api";
import type { LeaderboardStorageData } from "@/lib/storage";
import {
    leaderboard,
    leaderboardOptIn,
    userStats as userStatsStorage,
} from "@/lib/storage";
import { periodStart } from "./watchTime";
import { setOptOutPending } from "./watchTimeQueue";

let preferenceRevision = 0;
let preferenceQueue: Promise<void> | undefined;

interface ParticipationChange {
    owner: string;
    enabled: boolean;
}

// Retain only the last acknowledgement in the current burst. It is the
// rollback value if a later request fails, even if we skipped its UI write.
let acknowledged: ParticipationChange | undefined;

export function isSavingParticipation() {
    return preferenceQueue !== undefined;
}

async function authenticated<T>(
    operation: () => Promise<T>,
    expectedOwner: string,
): Promise<T | null> {
    const jwt = await getBackendToken(expectedOwner);
    if (!jwt) return null;
    apiClient.setToken(jwt);
    try {
        return await operation();
    } catch (error) {
        if (!(error instanceof ApiError && error.isAuthError())) throw error;
        const refreshed = await getBackendToken(expectedOwner, jwt);
        if (!refreshed || refreshed === jwt) throw error;
        apiClient.setToken(refreshed);
        return operation();
    }
}

interface PendingStats {
    verifyMembership: boolean;
    owner: string;
    revision: number;
    request: Promise<UserStatsResponse | null>;
}

let pendingStats: PendingStats | undefined;

export async function fetchUserStats(
    verifyMembership = false,
): Promise<UserStatsResponse | null> {
    // Keep reads behind pending consent changes, including after popup reopen.
    while (preferenceQueue) await preferenceQueue.catch(() => {});
    const revision = preferenceRevision;
    const owner = await browser.storage.local.get("discord_token");
    const token = owner.discord_token;
    if (typeof token !== "string" || !token) return null;
    if (revision !== preferenceRevision)
        return fetchUserStats(verifyMembership);
    if (pendingStats?.owner === token) {
        if (
            pendingStats.revision === revision &&
            (!verifyMembership || pendingStats.verifyMembership)
        )
            return pendingStats.request;
        // Serialize behind an ordinary read so its stale result cannot win.
        await pendingStats.request;
        if (
            (await browser.storage.local.get("discord_token")).discord_token !==
            token
        )
            return null;
        return fetchUserStats(verifyMembership);
    }
    const request = safeApiCall(async () => {
        const data = await authenticated(
            () => apiClient.getUserStats(verifyMembership),
            token,
        );
        if (!data) return null;
        const current = await browser.storage.local.get("discord_token");
        if (current.discord_token !== owner.discord_token) return null;
        if (preferenceQueue || revision !== preferenceRevision) return data;
        await leaderboardOptIn.setValue(data.leaderboardOptIn);
        if (revision === preferenceRevision)
            await userStatsStorage.setValue({ ...data, fetchedAt: Date.now() });
        return data;
    }).finally(() => {
        if (pendingStats?.request === request) pendingStats = undefined;
    });
    pendingStats = { verifyMembership, owner: token, revision, request };
    return request;
}

async function commitParticipation(
    token: string,
    revision: number,
    enabled: boolean,
) {
    const stats = await userStatsStorage.getValue();
    const current = await browser.storage.local.get([
        "discord_token",
        "watch_owner",
    ]);
    if (revision !== preferenceRevision) return;
    if (current.discord_token !== token)
        throw new Error("Discord session changed.");
    await leaderboardOptIn.setValue(enabled);
    if (
        stats &&
        stats.user.discordId === current.watch_owner &&
        revision === preferenceRevision
    ) {
        await userStatsStorage.setValue({
            ...stats,
            leaderboardOptIn: enabled,
        });
    }
}

// Capture the account at enqueue time. Never run two PATCHes concurrently,
// and skip superseded choices that have not yet reached the server.
export function updateLeaderboardOptIn(optIn: boolean): Promise<void> {
    const revision = ++preferenceRevision;
    const owner = browser.storage.local.get("discord_token").catch(() => null);
    const previous = preferenceQueue;
    const request = (async () => {
        // An earlier failure belongs to its own caller. Still send the latest choice.
        if (previous) await previous.catch(() => {});
        const token = (await owner)?.discord_token;
        if (revision !== preferenceRevision) return;
        if (typeof token !== "string" || !token)
            throw new Error("Sign in to Discord first.");
        const prior =
            acknowledged?.owner === token ? acknowledged.enabled : undefined;
        if (!optIn) {
            await setOptOutPending(true, token);
            if (revision !== preferenceRevision) return;
        }
        if (prior !== optIn) {
            try {
                const data = await authenticated(
                    () =>
                        apiClient.updatePreferences({
                            leaderboardOptIn: optIn,
                        }),
                    token,
                );
                if (!data || data.leaderboardOptIn !== optIn)
                    throw new Error("Leaderboard change was not confirmed.");
                acknowledged = { owner: token, enabled: data.leaderboardOptIn };
            } catch (error) {
                if (revision === preferenceRevision && prior !== undefined)
                    await commitParticipation(token, revision, prior);
                throw error;
            }
        }
        if (revision !== preferenceRevision) return;
        await commitParticipation(token, revision, optIn);
        if (optIn && revision === preferenceRevision)
            await setOptOutPending(false, token);
    })().finally(() => {
        if (preferenceQueue === request) {
            preferenceQueue = undefined;
            acknowledged = undefined;
        }
    });
    preferenceQueue = request;
    return request;
}

const recent = new Map<LeaderboardPeriod, LeaderboardStorageData>();
const pending = new Map<string, Promise<LeaderboardResponse | null>>();

export function fetchLeaderboard(params: LeaderboardQueryParams = {}) {
    const period = params.period ?? "weekly";
    const now = Date.now();
    const start = periodStart(period === "all_time" ? "allTime" : period, now);
    const key = JSON.stringify([period, params.limit, params.periodKey, start]);
    const existing = pending.get(key);
    if (existing) return existing;

    const request = safeApiCall(async () => {
        if (!params.periodKey) {
            const cached = recent.get(period) ?? (await leaderboard.getValue());
            if (
                cached?.period === period &&
                cached.limit === params.limit &&
                cached.periodKey &&
                cached.fetchedAt >= start &&
                cached.fetchedAt <= now &&
                now - cached.fetchedAt < 300000
            ) {
                recent.set(period, cached);
                return { ...cached, periodKey: cached.periodKey };
            }
        }
        const data = await apiClient.getLeaderboard(params);
        if (data.period !== period)
            throw new Error("Unexpected leaderboard period");
        if (!params.periodKey) {
            const entry = { ...data, limit: params.limit, fetchedAt: now };
            recent.set(period, entry);
            await leaderboard.setValue(entry);
        }
        return data;
    }).finally(() => pending.delete(key));
    pending.set(key, request);
    return request;
}
