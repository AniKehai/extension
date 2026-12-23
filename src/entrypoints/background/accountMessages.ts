import { fetchDiscordUser, loginWithDiscord } from "@/domains/discord";
import {
    clearDiscordSession,
    OAUTH_KEYS,
    TOKEN_KEYS,
} from "@/domains/discord/tokens";
import {
    clearPendingWatchTime,
    fetchUserStats,
    flushBeforeLogout,
    onHeartbeatAlarm,
    updateLeaderboardOptIn,
} from "@/domains/leaderboard";
import type { RuntimeMessage } from "@/shared/types";
import { authState, clearPresence, gateway } from "./state";

export async function handleAccountMessage(
    message: RuntimeMessage,
    sendResponse: (response: unknown) => void,
) {
    if (message.type === "LOGIN_DISCORD") {
        if (authState.isLoggingOut) {
            sendResponse({
                status: "failed",
                error: "Sign-out is in progress.",
            });
            return;
        }
        await browser.storage.local.remove("auth_error");

        try {
            const result = await loginWithDiscord();
            if (result.status === "token") {
                await gateway.connect();
                sendResponse({ status: "token" });
            } else {
                sendResponse(result);
            }
        } catch (err) {
            sendResponse({
                status: "failed",
                error: err instanceof Error ? err.message : "Error",
            });
        }
        return;
    }

    if (message.type === "FETCH_DISCORD_USER") {
        const user = await fetchDiscordUser();
        sendResponse({ user });
        return;
    }

    if (message.type === "LOGOUT_DISCORD") {
        if (authState.isLoggingOut) {
            sendResponse({
                success: false,
                error: "Sign-out is already in progress.",
            });
            return;
        }

        authState.isLoggingOut = true;
        try {
            await clearPresence("logout");
            gateway.disconnect(true);
            await flushBeforeLogout();
            await clearDiscordSession([
                ...OAUTH_KEYS,
                ...TOKEN_KEYS,
                "watch_owner",
            ]);

            await clearPendingWatchTime();
        } finally {
            authState.isLoggingOut = false;
        }
        sendResponse({ success: true });
        return;
    }

    if (message.type === "GET_USER_STATS") {
        const stats = authState.isLoggingOut
            ? null
            : await fetchUserStats(message.verifyMembership === true);
        sendResponse({ success: true, stats });
        return;
    }

    if (message.type === "SET_LEADERBOARD_OPT_IN") {
        if (authState.isLoggingOut || typeof message.enabled !== "boolean") {
            sendResponse({
                success: false,
                error: "Cannot update leaderboard participation.",
            });
            return;
        }
        await updateLeaderboardOptIn(message.enabled);
        // A paused balance may have reached its deadline while
        // awaiting a decision. Restore the alarm after resuming.
        if (message.enabled) void onHeartbeatAlarm();
        sendResponse({ success: true });
        return;
    }

    sendResponse({ success: false, error: "Unknown request." });
}
