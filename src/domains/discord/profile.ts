import { logger } from "@/shared/logger";
import type { DiscordUser } from "@/shared/types";
import { refreshDiscordToken } from "./tokens";

const USER_DATA_KEY = "discord_user_data";

export async function getCachedDiscordUser(): Promise<DiscordUser | null> {
    const storage = await browser.storage.local.get(USER_DATA_KEY);
    const userData = storage[USER_DATA_KEY];
    if (userData && typeof userData === "object") {
        return userData as DiscordUser;
    }
    return null;
}

export async function setCachedDiscordUser(user: DiscordUser): Promise<void> {
    await browser.storage.local.set({ [USER_DATA_KEY]: user });
}

export async function clearCachedDiscordUser(): Promise<void> {
    await browser.storage.local.remove(USER_DATA_KEY);
}

export async function fetchDiscordUser(
    forceRefresh = false,
): Promise<DiscordUser | null> {
    if (!forceRefresh) {
        const cached = await getCachedDiscordUser();
        if (cached) {
            return cached;
        }
    }

    const storage = await browser.storage.local.get("discord_token");
    const token = storage.discord_token;

    if (!token || typeof token !== "string") {
        return null;
    }

    try {
        const res = await fetch("https://discord.com/api/users/@me", {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!res.ok) {
            if (res.status === 401) {
                logger.warn("Discord token expired, attempting refresh");
                const newToken = await refreshDiscordToken();
                if (newToken) {
                    return fetchDiscordUser(true);
                }
            }
            logger.error(
                "Failed to fetch Discord user:",
                res.status,
                await res.text(),
            );
            return getCachedDiscordUser();
        }

        const userData = (await res.json()) as DiscordUser;
        await setCachedDiscordUser(userData);
        return userData;
    } catch (error) {
        logger.error("Fetch Discord User Error:", error);
        return getCachedDiscordUser();
    }
}

export async function refreshDiscordUserOnStartup(): Promise<void> {
    const storage = await browser.storage.local.get("discord_token");
    const token = storage.discord_token;

    if (!token || typeof token !== "string") {
        return;
    }

    try {
        const user = await fetchDiscordUser(true);
        if (user) {
            logger.log(
                "Discord user refreshed on startup:",
                user.username,
                `(${user.id})`,
            );
        }
    } catch (error) {
        logger.error("Startup Discord user refresh failed:", error);
    }
}

export function getAvatarUrl(user: DiscordUser, size = 256): string | null {
    if (!user.avatar) return null;
    const ext = user.avatar.startsWith("a_") ? "gif" : "png";
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=${size}`;
}

export function getBannerUrl(user: DiscordUser, size = 512): string | null {
    if (!user.banner) return null;
    const ext = user.banner.startsWith("a_") ? "gif" : "png";
    return `https://cdn.discordapp.com/banners/${user.id}/${user.banner}.${ext}?size=${size}`;
}

export function getDisplayName(user: DiscordUser): string {
    return user.global_name ?? user.username;
}
