import { fetchDiscordUser, loginWithDiscord } from "@/discord";
import { cancelAuthTab } from "@/discord/tabAuth";
import { fetchUserStats, updateLeaderboardOptIn } from "@/leaderboard/client";
import { onHeartbeatAlarm } from "@/leaderboard/heartbeat";
import { recoverWatchTime } from "@/leaderboard/sync";
import type { RuntimeMessage } from "@/shared/types";
import { logout } from "./logout";
import { authState, gateway } from "./state";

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

    if (message.type === "CANCEL_DISCORD_LOGIN") {
        await cancelAuthTab(message.tabId);
        sendResponse({ success: true });
        return;
    }

    if (message.type === "FETCH_DISCORD_USER") {
        const user = await fetchDiscordUser();
        sendResponse({ user });
        return;
    }

    if (message.type === "LOGOUT_DISCORD") {
        sendResponse(await logout(message.confirmationId));
        return;
    }

    if (message.type === "RETRY_WATCH_TIME") {
        const feedback = authState.isLoggingOut
            ? "Sign-out is in progress."
            : await recoverWatchTime("manual");
        sendResponse({ success: true, feedback });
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
