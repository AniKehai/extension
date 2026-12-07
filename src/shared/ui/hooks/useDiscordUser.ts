import { useCallback, useEffect, useState } from "react";
import { browser } from "wxt/browser";
import {
    fetchDiscordUser,
    getAvatarUrl,
    getBannerUrl,
    getDisplayName,
} from "@/domains/discord";
import type { DiscordUser } from "@/shared/types";

export interface UseDiscordUserReturn {
    user: DiscordUser | null;
    avatarUrl: string | null;
    bannerUrl: string | null;
    displayName: string;
    isLoading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
}

export function useDiscordUser(): UseDiscordUserReturn {
    const [user, setUser] = useState<DiscordUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchUser = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const userData = await fetchDiscordUser();
            setUser(userData);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to fetch user",
            );
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    // React to Discord user data written by the background service worker
    // (e.g., after OAuth completes or the user profile is refreshed).
    useEffect(() => {
        const onStorageChanged = (
            changes: Record<string, { newValue?: unknown; oldValue?: unknown }>,
            area: string,
        ) => {
            if (area !== "local") return;
            const next = changes.discord_user_data?.newValue;
            if (next && typeof next === "object") {
                setUser(next as DiscordUser);
            }
        };

        browser.storage.onChanged.addListener(onStorageChanged);
        return () => browser.storage.onChanged.removeListener(onStorageChanged);
    }, []);

    const avatarUrl = user ? getAvatarUrl(user) : null;
    const bannerUrl = user ? getBannerUrl(user) : null;
    const displayName = user ? getDisplayName(user) : "Not logged in";

    return {
        user,
        avatarUrl,
        bannerUrl,
        displayName,
        isLoading,
        error,
        refetch: fetchUser,
    };
}
