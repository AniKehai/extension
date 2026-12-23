import { useEffect, useState } from "react";
import { browser } from "wxt/browser";
import { getAvatarUrl, getDisplayName } from "@/domains/discord";
import type { DiscordUser } from "@/shared/types";
import { getDiscordUser } from "../lib/runtime-messages";

export function useDiscordUser() {
    const [user, setUser] = useState<DiscordUser | null | undefined>();
    useEffect(() => {
        let current = true;
        const onChange = (
            changes: Record<string, { newValue?: unknown }>,
            area: string,
        ) => {
            if (area !== "local" || !changes.discord_user_data) return;
            current = false;
            const next = changes.discord_user_data.newValue;
            setUser(
                next && typeof next === "object" ? (next as DiscordUser) : null,
            );
        };
        browser.storage.onChanged.addListener(onChange);
        void getDiscordUser()
            .catch(() => null)
            .then((value) => {
                if (current) setUser(value);
            });
        return () => {
            current = false;
            browser.storage.onChanged.removeListener(onChange);
        };
    }, []);
    return {
        user: user ?? null,
        avatarUrl: user ? getAvatarUrl(user) : null,
        displayName: user ? getDisplayName(user) : "Not logged in",
        isLoading: user === undefined,
    };
}
