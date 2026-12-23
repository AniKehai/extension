import { apiClient } from "@/shared/api";
import { APPLICATION_ID } from "@/shared/constants";
import { logger } from "@/shared/logger";
import { backendJwt } from "@/shared/storage/backendJwt";
import { userStats as userStatsStorage } from "@/shared/storage/leaderboard";
import { leaderboardOptIn } from "@/shared/storage/preferences";

export const TOKEN_KEYS = [
    "discord_token",
    "discord_refresh_token",
    "discord_token_expires_at",
];

export const OAUTH_KEYS = ["oauth_verifier", "oauth_state", "oauth_expires_at"];

export async function clearDiscordSession(keys: string[] = TOKEN_KEYS) {
    apiClient.setToken(null);
    await Promise.all([
        browser.storage.local.remove([...keys, "discord_user_data"]),
        backendJwt.setValue(null),
        userStatsStorage.setValue(null),
        leaderboardOptIn.setValue(false),
    ]);
}

export async function storeDiscordToken(
    data: { access_token: string; refresh_token?: string; expires_in: number },
    fallback?: string,
) {
    if (
        typeof data.access_token !== "string" ||
        !data.access_token ||
        !(data.expires_in > 0) ||
        !Number.isFinite(data.expires_in)
    )
        throw new Error("Discord returned an invalid token response.");
    await browser.storage.local.set({
        discord_token: data.access_token,
        discord_refresh_token: data.refresh_token ?? fallback ?? null,
        discord_token_expires_at: Date.now() + data.expires_in * 1000,
    });
    await exchangeForBackendToken(data.access_token);
}

let pendingExchange:
    | { accessToken: string; request: Promise<void> }
    | undefined;
export function exchangeForBackendToken(accessToken: string): Promise<void> {
    if (pendingExchange?.accessToken === accessToken)
        return pendingExchange.request;
    const request = exchange(accessToken).finally(() => {
        if (pendingExchange?.request === request) pendingExchange = undefined;
    });
    pendingExchange = { accessToken, request };
    return request;
}

async function exchange(accessToken: string): Promise<void> {
    const storage = await browser.storage.local.get("discord_token");
    const storedToken = storage.discord_token;
    if (!accessToken || accessToken !== storedToken) {
        return;
    }

    try {
        const response = await apiClient.authDiscord({ accessToken });
        const current = await browser.storage.local.get("discord_token");
        if (current.discord_token !== accessToken) return;
        await browser.storage.local.set({
            watch_owner: response.user.discordId,
        });
        await backendJwt.setValue(response.token);
        apiClient.setToken(response.token);
        await leaderboardOptIn.setValue(response.user.leaderboardOptIn);
        logger.log(
            "[auth] Backend JWT obtained, guild member:",
            response.user.isGuildMember,
        );
    } catch (e) {
        logger.error("[auth] Failed to exchange for backend token:", e);
        // Don't throw - core Discord RP should still work
    }
}

let inFlightRefresh: Promise<string | null> | null = null;

export function refreshDiscordToken(): Promise<string | null> {
    if (!inFlightRefresh) {
        inFlightRefresh = performRefresh().finally(() => {
            inFlightRefresh = null;
        });
    }
    return inFlightRefresh;
}
async function performRefresh(): Promise<string | null> {
    const storage = await browser.storage.local.get("discord_refresh_token");
    const refreshToken = storage.discord_refresh_token;
    if (typeof refreshToken !== "string" || !refreshToken) return null;

    const body = new URLSearchParams({
        client_id: APPLICATION_ID,
        grant_type: "refresh_token",
        refresh_token: refreshToken,
    });

    try {
        const res = await fetch("https://discord.com/api/oauth2/token", {
            method: "POST",
            signal: AbortSignal.timeout(15000),
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: body.toString(),
        });
        const data = await res.json();

        // A late refresh must not overwrite a newer login or undo logout.
        const current = await browser.storage.local.get(
            "discord_refresh_token",
        );
        if (current.discord_refresh_token !== refreshToken) return null;
        if (res.ok && data.access_token) {
            await storeDiscordToken(data, refreshToken);
            return data.access_token;
        }

        if (data.error === "invalid_grant") {
            logger.log(
                "Token Refresh: refresh token rejected. Clearing tokens and backend auth.",
            );
            await clearDiscordSession();
        } else {
            logger.error("Token Refresh failed (tokens kept):", res.status);
        }
        return null;
    } catch (error) {
        logger.error("Token Refresh Error:", error);
        return null;
    }
}
