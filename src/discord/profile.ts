import { logger } from "@/lib/logger";
import type { DiscordUser } from "@/lib/types";
import { refreshDiscordToken } from "./tokens";

interface PendingProfile {
    token: string;
    request: Promise<DiscordUser | null>;
}

let pending: PendingProfile | undefined;

export async function fetchDiscordUser(
    forceRefresh = false,
): Promise<DiscordUser | null> {
    const { discord_token: token, discord_user_data: cached } =
        await browser.storage.local.get(["discord_token", "discord_user_data"]);
    if (typeof token !== "string" || !token) return null;
    if (!forceRefresh && cached && typeof cached === "object")
        return cached as DiscordUser;
    if (pending?.token === token) return pending.request;
    const request = requestProfile(token, true).finally(() => {
        if (pending?.request === request) pending = undefined;
    });
    pending = { token, request };
    return request;
}

async function requestProfile(
    token: string,
    allowRefresh: boolean,
): Promise<DiscordUser | null> {
    try {
        const res = await fetch("https://discord.com/api/users/@me", {
            signal: AbortSignal.timeout(10000),
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!res.ok) {
            if (res.status === 401 && allowRefresh) {
                if (
                    (await browser.storage.local.get("discord_token"))
                        .discord_token !== token
                )
                    return null;
                logger.warn("Discord token expired, attempting refresh");
                const newToken = await refreshDiscordToken();
                if (newToken) {
                    return requestProfile(newToken, false);
                }
            }
            logger.error("Failed to fetch Discord user:", res.status);
            return null;
        }

        const userData = (await res.json()) as DiscordUser;
        if (
            (await browser.storage.local.get("discord_token")).discord_token !==
            token
        )
            return null;
        await browser.storage.local.set({ discord_user_data: userData });
        return userData;
    } catch (error) {
        logger.error("Fetch Discord User Error:", error);
        return null;
    }
}

export function getAvatarUrl(user: DiscordUser, size = 256): string | null {
    if (!user.avatar) return null;
    const ext = user.avatar.startsWith("a_") ? "gif" : "png";
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=${size}`;
}

export function getDisplayName(user: DiscordUser): string {
    return user.global_name ?? user.username;
}
