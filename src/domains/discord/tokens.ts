import { apiClient } from "@/shared/api";
import { APPLICATION_ID } from "@/shared/constants";
import { logger } from "@/shared/logger";
import { backendJwt } from "@/shared/storage/backendJwt";
import { userStats as userStatsStorage } from "@/shared/storage/leaderboard";
import { leaderboardOptIn } from "@/shared/storage/preferences";

const TOKEN_KEYS = [
    "discord_token",
    "discord_refresh_token",
    "discord_token_expires_at",
];

/**
 * Exchange Discord access token for backend JWT
 */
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
    // Guard: only exchange if both accessToken and stored discord_token exist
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
        // Sync leaderboard opt-in from server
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
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: body.toString(),
        });
        const data = await res.json();

        // A late refresh must not overwrite a newer login or undo logout.
        const current = await browser.storage.local.get(
            "discord_refresh_token",
        );
        if (current.discord_refresh_token !== refreshToken) return null;
        if (data.access_token) {
            const expiresAt = Date.now() + data.expires_in * 1000;
            await browser.storage.local.set({
                discord_token: data.access_token,
                discord_refresh_token: data.refresh_token ?? refreshToken,
                discord_token_expires_at: expiresAt,
            });
            // Exchange the new Discord access token for a backend JWT
            await exchangeForBackendToken(data.access_token);
            return data.access_token;
        }

        if (data.error === "invalid_grant") {
            logger.log(
                "Token Refresh: refresh token rejected. Clearing tokens and backend auth.",
            );
            await browser.storage.local.remove(TOKEN_KEYS);
            await backendJwt.setValue(null);
            await userStatsStorage.setValue(null);
            apiClient.setToken(null);
            await leaderboardOptIn.setValue(false);
        } else {
            logger.error(
                "Token Refresh failed (tokens kept):",
                res.status,
                data,
            );
        }
        return null;
    } catch (error) {
        logger.error("Token Refresh Error:", error);
        return null;
    }
}
