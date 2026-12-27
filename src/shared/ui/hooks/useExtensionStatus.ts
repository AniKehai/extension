import { useCallback, useEffect, useRef, useState } from "react";
import { browser } from "wxt/browser";

import {
    confirmedSeconds,
    periodStart,
    type WatchPeriod,
} from "@/domains/leaderboard/watchTotals";
import { logger } from "@/shared/logger";
import {
    backendJwt,
    isGatewayReady as isGatewayReadyStorage,
    userStats as userStatsStorage,
} from "@/shared/storage";
import type { UserStatsStorageData } from "@/shared/storage/leaderboard";
import type { ViewName } from "../../../shared/types";
import {
    cancelDiscordLogin,
    fetchUserStats,
    getStatus,
    loginDiscord,
    logoutDiscord,
} from "../lib/runtime-messages";
import { syncStatus } from "../lib/syncStatus";
import { useLeaderboardPreference } from "./useLeaderboardPreference";
import { usePlaybackPreferences } from "./usePlaybackPreferences";
import { usePlaybackSnapshot } from "./usePlaybackSnapshot";
import { useUtcDay } from "./useUtcDay";

async function refreshCachedStats(stillCurrent: () => boolean) {
    const [cached, { api_pause_until }] = await Promise.all([
        userStatsStorage.getValue(),
        browser.storage.local.get("api_pause_until"),
    ]);
    const now = Date.now();
    if (
        !stillCurrent() ||
        (typeof api_pause_until === "number" && api_pause_until > now)
    )
        return;
    if (
        !cached ||
        cached.fetchedAt < periodStart("daily", now) ||
        now - (cached.fetchedAt ?? 0) >= 30 * 60_000
    )
        void fetchUserStats();
}

export function useExtensionStatus() {
    const { online, currentAnime, setCurrentAnime, accumulator } =
        usePlaybackSnapshot();
    const utcDay = useUtcDay();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isGatewayReady, setIsGatewayReady] = useState(false);

    const [userStats, setUserStats] = useState<UserStatsStorageData | null>(
        null,
    );
    const [isBootstrapping, setIsBootstrapping] = useState(true);
    const [statusUnavailable, setStatusUnavailable] = useState(false);
    const [authTabId, setAuthTabId] = useState<number>();
    const [isAuthLoading, setIsAuthLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const preferences = usePlaybackPreferences(setError);
    const membership = useLeaderboardPreference(isAuthenticated, setError);
    const [view, setView] = useState<ViewName>("home");

    const statusRevision = useRef(0);
    const gatewayRevision = useRef(0);
    const authTabRevision = useRef(0);
    const refresh = useCallback(async (forceStatsFetch = false) => {
        const revision = ++statusRevision.current;
        try {
            const gatewayAtStart = gatewayRevision.current;
            const authTabAtStart = authTabRevision.current;
            const res = await getStatus();
            if (revision !== statusRevision.current) return;
            setIsBootstrapping(false);
            setStatusUnavailable(false);
            setIsAuthenticated(res.hasToken);
            if (authTabAtStart === authTabRevision.current)
                setAuthTabId(res.authTabId);
            if (gatewayAtStart === gatewayRevision.current)
                setIsGatewayReady(res.isGatewayReady);

            if (res.authError) {
                setError(res.authError);
                setIsAuthLoading(false);
                void browser.storage.local.remove("auth_error").catch(() => {});
            } else if (res.hasToken) {
                setIsAuthLoading(false);
                setError(null);
                if (forceStatsFetch) void fetchUserStats();
                else
                    void refreshCachedStats(
                        () => revision === statusRevision.current,
                    ).catch((err) =>
                        logger.warn(
                            "[popup] Could not refresh cached stats",
                            err,
                        ),
                    );
            }
        } catch (err) {
            if (revision !== statusRevision.current) return;
            setIsBootstrapping(false);
            setStatusUnavailable(true);
            setError("Could not check your account. Please try again.");
            logger.error("[popup] failed to read status", err);
        }
    }, []);

    useEffect(() => {
        let mounted = true;
        let receivedStats = false;

        void refresh();
        void userStatsStorage
            .getValue()
            .then((stats) => {
                if (mounted && !receivedStats) setUserStats(stats);
            })
            .catch((err) =>
                logger.warn("[popup] Could not read cached stats", err),
            );

        const unwatchUserStats = userStatsStorage.watch(
            (value: UserStatsStorageData | null) => {
                receivedStats = true;
                setUserStats(value);
            },
        );

        const unwatchBackendJwt = backendJwt.watch((jwt: string | null) => {
            if (jwt) {
                void refresh();
            }
        });

        const unwatchIsGatewayReady = isGatewayReadyStorage.watch((ready) => {
            gatewayRevision.current++;
            setIsGatewayReady(ready);
            if (ready) {
                setIsAuthLoading(false);
            }
        });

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
                setIsBootstrapping(false);
                setStatusUnavailable(false);
                setIsAuthenticated(hasToken);
                if (!hasToken) {
                    setIsGatewayReady(false);
                } else {
                    void refresh();
                }
            }

            if (changes.oauth_tab_id) {
                authTabRevision.current++;
                const id = changes.oauth_tab_id.newValue;
                setAuthTabId(typeof id === "number" ? id : undefined);
                setIsAuthLoading(false);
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
            unwatchUserStats();
            unwatchIsGatewayReady();
            unwatchBackendJwt();
        };
    }, [refresh]);

    const previousDay = useRef(utcDay);
    useEffect(() => {
        if (previousDay.current === utcDay) return;
        previousDay.current = utcDay;
        if (isAuthenticated) void refresh();
    }, [utcDay, refresh, isAuthenticated]);

    const login = useCallback(async () => {
        setIsAuthLoading(true);
        setError(null);
        const revision = statusRevision.current;
        const tabRevision = authTabRevision.current;
        const current = () =>
            revision === statusRevision.current &&
            tabRevision === authTabRevision.current;
        try {
            if (statusUnavailable) {
                await refresh();
                return;
            }
            const res = await loginDiscord();
            if (!current()) return;
            if (res.status === "failed") {
                setError(res.error ?? "Login was cancelled or failed.");
                return;
            }
            await refresh();
        } catch (err) {
            if (current())
                setError(
                    err instanceof Error
                        ? err.message
                        : "Sign-in failed. Please try again.",
                );
        } finally {
            setIsAuthLoading(false);
        }
    }, [refresh, statusUnavailable]);

    const cancelLogin = useCallback(async () => {
        if (authTabId === undefined) return;
        try {
            await cancelDiscordLogin(authTabId);
        } catch {
            setError(
                "Could not cancel sign-in. Close the Discord sign-in tab to try again.",
            );
        }
    }, [authTabId]);

    const logout = useCallback(
        async (confirmationId?: string) => {
            setError(null);
            try {
                const result = await logoutDiscord(confirmationId);
                if (result.status === "confirmation_required") return result;
                setIsAuthenticated(false);
                setIsGatewayReady(false);
                setCurrentAnime(null);
                setView("home");
            } catch (error) {
                setError(
                    error instanceof Error ? error.message : "Sign-out failed.",
                );
            }
            return null;
        },
        [setCurrentAnime],
    );

    const refreshUserStats = useCallback(async () => {
        if (!isAuthenticated) return null;
        return fetchUserStats(true);
    }, [isAuthenticated]);

    const balance =
        accumulator?.owner &&
        userStats &&
        accumulator.owner !== userStats.user.discordId
            ? null
            : accumulator;
    const now = Date.now();
    const watchRank = (period: WatchPeriod) =>
        userStats && userStats.fetchedAt >= periodStart(period, now)
            ? userStats.stats?.[period]?.rank
            : undefined;
    const estimatedSeconds = Math.floor((balance?.pendingMs ?? 0) / 1000);

    const watchSeconds = (period: WatchPeriod) =>
        confirmedSeconds(period, userStats, balance?.confirmed, now) +
        estimatedSeconds;
    return {
        ...preferences,
        ...membership,
        optOutPending: !!balance?.optOutPending,
        online,
        sync: syncStatus(balance, membership.leaderboardOptIn, online),
        isAuthenticated,
        isGatewayReady,
        userStats,
        currentAnime,
        watchSeconds,
        watchRank,
        hasEstimates: estimatedSeconds > 0,
        isBootstrapping,
        statusUnavailable,
        isAuthLoading,
        error,
        view,
        setView,
        login,
        cancelLogin: authTabId === undefined ? undefined : cancelLogin,
        logout,
        refreshUserStats,
        refresh,
        setError,
    };
}

export type ExtensionStatus = ReturnType<typeof useExtensionStatus>;
