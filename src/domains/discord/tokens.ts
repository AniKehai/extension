import { apiClient } from "@/shared/api";
import { APPLICATION_ID } from "@/shared/constants";
import { logger } from "@/shared/logger";
import { BACKEND_RETRY_ALARM, recoverBackendSession } from "./backendSession";

export const TOKEN_KEYS = [
    "discord_token",
    "discord_refresh_token",
    "discord_token_expires_at",
];

export const OAUTH_KEYS = [
    "oauth_verifier",
    "oauth_state",
    "oauth_expires_at",
    "oauth_tab_id",
    "oauth_redirect_uri",
];

export async function clearDiscordSession(keys: string[] = TOKEN_KEYS) {
    apiClient.setToken(null);
    await Promise.all([
        browser.storage.local.remove([
            ...keys,
            "discord_user_data",
            "user_stats",
            "leaderboard_opt_in",
            "backend_jwt",
            "backend_auth_retry",
        ]),
        browser.alarms.clear(BACKEND_RETRY_ALARM),
    ]);
}

export async function exchangeCodeForToken(
    code: string,
    redirectUri: string,
    verifier: string,
) {
    const body = new URLSearchParams({
        client_id: APPLICATION_ID,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        code_verifier: verifier,
    });

    const res = await fetch("https://discord.com/api/oauth2/token", {
        method: "POST",
        signal: AbortSignal.timeout(15000),
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
    });

    const data = await res.json();
    if (!res.ok) throw new Error("Failed to exchange code for token.");
    return data;
}

type DiscordToken = {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
};

export async function persistDiscordCredentials(
    data: DiscordToken,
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
        backend_auth_retry: null,
        ...(!fallback && { backend_jwt: null }),
        discord_refresh_token: data.refresh_token ?? fallback ?? null,
        discord_token_expires_at: Date.now() + data.expires_in * 1000,
    });
}

export async function storeDiscordToken(data: DiscordToken, fallback?: string) {
    await persistDiscordCredentials(data, fallback);
    await recoverBackendSession();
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
