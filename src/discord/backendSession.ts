import { ApiError, type AuthDiscordResponse, apiClient } from "@/lib/api";
import type { BackendRetry } from "@/lib/api/sessionStatus";
import { logger } from "@/lib/logger";

export const BACKEND_RETRY_ALARM = "backend_session_retry";

interface PendingSession {
    token: string;
    request: Promise<string | null>;
}

let pending: PendingSession | undefined;

async function scheduleRetry(when: number) {
    const existing = await browser.alarms.get(BACKEND_RETRY_ALARM);
    if (existing?.scheduledTime !== when)
        await browser.alarms.create(BACKEND_RETRY_ALARM, { when });
}

async function exchange(token: string, failures: number) {
    let response: AuthDiscordResponse;
    try {
        response = await apiClient.authDiscord({ accessToken: token });
        if (
            typeof response?.token !== "string" ||
            !response.token ||
            typeof response.user?.discordId !== "string" ||
            !response.user.discordId ||
            typeof response.user.leaderboardOptIn !== "boolean"
        )
            throw new Error("Invalid session response");
    } catch (error) {
        const current = await browser.storage.local.get("discord_token");
        if (current.discord_token !== token) return null;

        const apiError = error instanceof ApiError ? error : null;
        const automatic =
            !apiError ||
            apiError.isNetworkError() ||
            apiError.isServerError() ||
            apiError.isRateLimited();
        const delay = automatic
            ? Math.min(60_000 * 2 ** failures, 3_600_000)
            : 900_000;
        const retry: BackendRetry = {
            failures: failures + 1,
            at: Date.now() + Math.max(delay, apiError?.retryAfterMs ?? 0),
            automatic,
        };
        await browser.storage.local.set({ backend_auth_retry: retry });
        if (automatic) await scheduleRetry(retry.at);
        logger.warn("[auth] API session unavailable", apiError?.status);
        return null;
    }

    const current = await browser.storage.local.get("discord_token");
    if (current.discord_token !== token) return null;

    // Publish the owner and consent with the JWT so storage watchers see one session.
    await browser.storage.local.set({
        watch_owner: response.user.discordId,
        leaderboard_opt_in: response.user.leaderboardOptIn,
        backend_jwt: response.token,
        backend_auth_retry: null,
    });
    if (failures) await browser.alarms.clear(BACKEND_RETRY_ALARM);
    return response.token;
}

export async function getBackendToken(
    expectedToken?: string,
    rejectedJwt?: string,
): Promise<string | null> {
    const stored = await browser.storage.local.get([
        "discord_token",
        "backend_jwt",
        "backend_auth_retry",
    ]);
    const token = stored.discord_token;
    if (
        typeof token !== "string" ||
        !token ||
        (expectedToken !== undefined && token !== expectedToken)
    )
        return null;

    if (pending?.token === token) return pending.request;
    const retry = stored.backend_auth_retry as BackendRetry | null | undefined;
    const jwt = stored.backend_jwt;
    if (!retry && typeof jwt === "string" && jwt && jwt !== rejectedJwt)
        return jwt;
    if (retry && retry.at > Date.now()) {
        // Browser restarts can discard an alarm while retaining its deadline.
        if (retry.automatic) await scheduleRetry(retry.at);
        return null;
    }

    const request = exchange(token, retry?.failures ?? 0).finally(() => {
        if (pending?.request === request) pending = undefined;
    });
    pending = { token, request };
    return request;
}

export async function recoverBackendSession() {
    try {
        await getBackendToken();
    } catch {
        logger.warn("[auth] Could not restore API session");
    }
}
