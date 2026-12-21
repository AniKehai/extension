import { useCallback, useEffect, useRef, useState } from "react";
import { browser } from "wxt/browser";
import { fetchDiscordUser } from "@/domains/discord";
import {
    confirmedSeconds,
    type WatchPeriod,
} from "@/domains/leaderboard/watchTotals";
import { logger } from "@/shared/logger";
import type { WatchTimeAccumulatorData } from "@/shared/storage";
import {
    backendJwt,
    currentAnimeState,
    isGatewayReady as isGatewayReadyStorage,
    userStats as userStatsStorage,
    watchTimeAccumulator,
} from "@/shared/storage";
import type { UserStatsStorageData } from "@/shared/storage/leaderboard";
import type { AnimeState, ViewName } from "../../../shared/types";
import {
    fetchUserStats,
    getStatus,
    loginDiscord,
    logoutDiscord,
} from "../lib/runtime-messages";
import { syncStatus } from "../lib/syncStatus";
import { useLeaderboardPreference } from "./useLeaderboardPreference";
import { usePlaybackPreferences } from "./usePlaybackPreferences";

export function useExtensionStatus() {
    const [online, setOnline] = useState(() => navigator.onLine);
    useEffect(() => {
        const update = () => {
            setOnline(navigator.onLine);
            if (navigator.onLine)
                void browser.runtime
                    .sendMessage({ type: "NETWORK_RESTORED" })
                    .catch(() => {});
        };
        window.addEventListener("online", update);
        window.addEventListener("offline", update);
        return () => {
            window.removeEventListener("online", update);
            window.removeEventListener("offline", update);
        };
    }, []);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isGatewayReady, setIsGatewayReady] = useState(false);

    const [userStats, setUserStats] = useState<UserStatsStorageData | null>(
        null,
    );
    const [currentAnime, setCurrentAnime] = useState<AnimeState | null>(null);
    const [accumulator, setAccumulator] =
        useState<WatchTimeAccumulatorData | null>(null);
    const [isBootstrapping, setIsBootstrapping] = useState(true);
    const [isAuthLoading, setIsAuthLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const preferences = usePlaybackPreferences(setError);
    const membership = useLeaderboardPreference(isAuthenticated, setError);
    const [view, setView] = useState<ViewName>("home");

    const unwatchRefs = useRef<Array<() => void>>([]);

    const statusRevision = useRef(0);
    const gatewayRevision = useRef(0);
    const refresh = useCallback(async (forceStatsFetch = false) => {
        try {
            const revision = ++statusRevision.current;
            const gatewayAtStart = gatewayRevision.current;
            const res = await getStatus();
            if (revision !== statusRevision.current) return;
            setIsAuthenticated(res.hasToken);
            if (gatewayAtStart === gatewayRevision.current)
                setIsGatewayReady(res.isGatewayReady);

            if (res.authError) {
                setError(res.authError);
                setIsAuthLoading(false);
                await browser.storage.local.remove("auth_error");
            } else if (res.hasToken) {
                setIsAuthLoading(false);
                setError(null);
                // Fetch fresh user stats when authenticated, but reuse the cached stats for 30 minutes
                if (forceStatsFetch) {
                    void fetchUserStats();
                } else {
                    const cached = await userStatsStorage.getValue();
                    const { api_pause_until } =
                        await browser.storage.local.get("api_pause_until");
                    if (
                        typeof api_pause_until === "number" &&
                        api_pause_until > Date.now()
                    )
                        return;
                    if (revision !== statusRevision.current) return;
                    if (
                        !cached ||
                        Date.now() - (cached.fetchedAt ?? 0) >= 30 * 60_000
                    ) {
                        void fetchUserStats();
                    }
                }
            }
        } catch (err) {
            logger.error("[popup] failed to read status", err);
        }
    }, []);

    useEffect(() => {
        let mounted = true;
        let receivedStats = false;
        let receivedAnime = false;
        const initialGateway = gatewayRevision.current;

        // Read initial values from storage and bootstrap auth status
        (async () => {
            try {
                const [isGatewayReadyValue, userStatsValue] = await Promise.all(
                    [
                        isGatewayReadyStorage.getValue(),
                        userStatsStorage.getValue(),
                    ],
                );

                if (!mounted) return;

                if (gatewayRevision.current === initialGateway)
                    setIsGatewayReady(isGatewayReadyValue);
                if (!receivedStats) setUserStats(userStatsValue);

                // Bootstrap auth status by calling refresh() before clearing isBootstrapping
                await refresh();
                if (mounted) setIsBootstrapping(false);
            } catch (err) {
                logger.error("[popup] failed to read initial storage", err);
                if (mounted) setIsBootstrapping(false);
            }
        })();

        const unwatchUserStats = userStatsStorage.watch(
            (value: UserStatsStorageData | null) => {
                receivedStats = true;
                setUserStats(value);
            },
        );
        unwatchRefs.current.push(unwatchUserStats);

        // Watch watchtime accumulator for live pending watchtime display
        let receivedAccumulator = false;
        const unwatchWatchTimeAccumulator = watchTimeAccumulator.watch(
            (value) => {
                receivedAccumulator = true;
                setAccumulator(value);
            },
        );
        unwatchRefs.current.push(unwatchWatchTimeAccumulator);

        // Watch backend JWT - fetch user stats when JWT becomes available
        const unwatchBackendJwt = backendJwt.watch((jwt: string | null) => {
            if (jwt) {
                void refresh();
            }
        });
        unwatchRefs.current.push(unwatchBackendJwt);

        const unwatchIsGatewayReady = isGatewayReadyStorage.watch((ready) => {
            gatewayRevision.current++;
            setIsGatewayReady(ready);
            if (ready) {
                setIsAuthLoading(false);
            }
        });
        unwatchRefs.current.push(unwatchIsGatewayReady);

        // Watch current anime state from background (reactive, no polling)
        const unwatchCurrentAnime = currentAnimeState.watch((anime) => {
            receivedAnime = true;
            setCurrentAnime(anime);
        });
        unwatchRefs.current.push(unwatchCurrentAnime);

        // Read initial current anime state
        currentAnimeState
            .getValue()
            .then((value) => {
                if (mounted && !receivedAnime) setCurrentAnime(value);
            })
            .catch((error: unknown) =>
                logger.warn("[popup] anime read failed", error),
            );

        // Read initial watchtime accumulator
        watchTimeAccumulator
            .getValue()
            .then((value) => {
                if (mounted && !receivedAccumulator) {
                    setAccumulator(value);
                    if (value.offlinePending && navigator.onLine)
                        void browser.runtime
                            .sendMessage({ type: "NETWORK_RESTORED" })
                            .catch(() => {});
                }
            })
            .catch((error: unknown) =>
                logger.warn("[popup] watch time read failed", error),
            );

        // Reactive storage listener for discord_token and auth_error changes
        const onStorageChanged = (
            changes: Record<string, { newValue?: unknown; oldValue?: unknown }>,
            areaName: string,
        ) => {
            if (areaName !== "local") return;

            if (changes.discord_token) {
                statusRevision.current++;
                const nextToken = changes.discord_token.newValue;
                const hasToken =
                    typeof nextToken === "string" && nextToken.length > 0;
                setIsAuthenticated(hasToken);
                if (!hasToken) {
                    setIsGatewayReady(false);
                } else {
                    // Token added (e.g., OAuth completed in another tab) - refresh full status
                    void refresh();
                }
            }

            if (changes.auth_error) {
                const nextError = changes.auth_error.newValue;
                if (typeof nextError === "string" && nextError.length > 0) {
                    setError(nextError);
                    setIsAuthLoading(false);
                    void browser.storage.local.remove("auth_error");
                }
            }
        };

        browser.storage.onChanged.addListener(onStorageChanged);

        return () => {
            mounted = false;
            statusRevision.current++;
            browser.storage.onChanged.removeListener(onStorageChanged);
            for (const unwatch of unwatchRefs.current) {
                unwatch();
            }
            unwatchRefs.current = [];
        };
    }, [refresh]);

    const login = useCallback(async () => {
        setIsAuthLoading(true);
        setError(null);
        try {
            const res = await loginDiscord();
            if (res?.status === "failed") {
                setError(res?.error ?? "Login was cancelled or failed.");
                setIsAuthLoading(false);
                return;
            }
            if (res.status === "pending") return;
            await refresh();
            await fetchDiscordUser();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong.",
            );
            setIsAuthLoading(false);
        }
    }, [refresh]);

    const logout = useCallback(async () => {
        try {
            await logoutDiscord();
            setIsAuthenticated(false);
            setIsGatewayReady(false);
            setCurrentAnime(null);
            setView("home");
        } catch (error) {
            setError(
                error instanceof Error ? error.message : "Sign-out failed.",
            );
        }
    }, []);

    const refreshUserStats = useCallback(async () => {
        if (!isAuthenticated) return null;
        return fetchUserStats(true);
    }, [isAuthenticated]);

    const now = Date.now();
    const watchSeconds = (period: WatchPeriod) =>
        confirmedSeconds(period, userStats, accumulator?.confirmed, now) +
        Math.floor((accumulator?.pendingMs ?? 0) / 1000);
    return {
        ...preferences,
        ...membership,
        optOutPending: !!accumulator?.optOutPending,
        online,
        sync: syncStatus(accumulator, membership.leaderboardOptIn, online),
        isAuthenticated,
        isGatewayReady,
        userStats,
        currentAnime,
        watchSeconds,
        isBootstrapping,
        isAuthLoading,
        error,
        view,
        setView,
        login,
        logout,
        refreshUserStats,
        refresh,
        setError,
    };
}

export type ExtensionStatus = ReturnType<typeof useExtensionStatus>;
