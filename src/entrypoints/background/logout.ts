import {
    clearDiscordSession,
    OAUTH_KEYS,
    TOKEN_KEYS,
} from "@/domains/discord/tokens";
import { updateFlushAlarm } from "@/domains/leaderboard/syncAlarm";
import {
    getOwner,
    serializeWatchTime,
} from "@/domains/leaderboard/watchTimeQueue";
import { watchTimeAccumulator } from "@/shared/storage";
import type { LogoutResponse } from "@/shared/types";
import { authState, clearPresence, gateway } from "./state";

type LogoutResult = LogoutResponse | { success: false; error: string };
let warning: { id: string; owner: string; seconds: number } | undefined;

export async function logout(confirmationId?: string): Promise<LogoutResult> {
    if (authState.isLoggingOut)
        return { success: false, error: "Sign-out is already in progress." };

    authState.isLoggingOut = true;
    try {
        const { discord_token } =
            await browser.storage.local.get("discord_token");
        return await serializeWatchTime(() =>
            finishLogout(discord_token, confirmationId),
        );
    } finally {
        authState.isLoggingOut = false;
    }
}

async function finishLogout(
    token: unknown,
    confirmationId?: string,
): Promise<LogoutResult> {
    const previous = warning;
    warning = undefined;
    if (confirmationId === undefined) await updateFlushAlarm("logout");

    const balance = await watchTimeAccumulator.getValue();
    const owner = await getOwner();
    const current = await browser.storage.local.get("discord_token");
    if (
        !token ||
        token !== current.discord_token ||
        (balance.owner && balance.owner !== owner)
    )
        return {
            success: false,
            error: "Your Discord session changed. Please try again.",
        };

    // A confirmation only covers the account and amount shown in the popup.
    const confirmed =
        previous && confirmationId === previous.id && owner === previous.owner;
    if (confirmationId !== undefined && !confirmed)
        return {
            success: false,
            error: "This confirmation expired. Please log out again.",
        };

    const seconds = Math.floor(balance.pendingMs / 1000);
    if (seconds > 0 && (!confirmed || seconds > previous.seconds)) {
        if (!owner)
            return {
                success: false,
                error: "Unable to verify the account for your unsynced watch time.",
            };
        warning = { id: crypto.randomUUID(), owner, seconds };
        return {
            status: "confirmation_required",
            confirmationId: warning.id,
            pendingSeconds: seconds,
        };
    }

    await clearDiscordSession([
        ...OAUTH_KEYS,
        ...TOKEN_KEYS,
        "watch_owner",
        "watchtime_accumulator",
    ]);
    try {
        await clearPresence("logout");
    } finally {
        gateway.disconnect(true);
    }
    await updateFlushAlarm();
    return { status: "logged_out" };
}
