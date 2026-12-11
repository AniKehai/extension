import { useCallback, useEffect, useRef, useState } from "react";
import { browser } from "wxt/browser";
import {
    showEpisodeTitle,
    showProgressBar,
    titleAsActivityName,
} from "@/domains/customization";
import { fetchDiscordUser } from "@/domains/discord";
import { fetchUserStats, updateLeaderboardOptIn } from "@/domains/leaderboard";
import { logger } from "@/shared/logger";
import {
    activityEnabled,
    backendJwt,
    checkActivityInterval,
    currentAnimeState,
    disabledSites,
    isGatewayReady as isGatewayReadyStorage,
    leaderboardOptIn,
    privacyEnabled,
    resetActivityTimeout,
    telemetryEnabled,
    userStats as userStatsStorage,
    watchTimeAccumulator,
} from "@/shared/storage";
import type {
    AnimeState,
    UserStatsStorageData,
    ViewName,
} from "../../../shared/types";
import {
    getStatus,
    loginDiscord,
    logoutDiscord,
    setActivityEnabled,
    setCheckActivityInterval,
    setPrivacyEnabled,
    setResetActivityTimeout,
} from "../lib/runtime-messages";

export function useExtensionStatus() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isGatewayReady, setIsGatewayReady] = useState(false);
    const [activityEnabledState, setActivityEnabledState] = useState(true);
    const [privacyEnabledState, setPrivacyEnabledState] = useState(false);
    const [resetActivityTimeoutState, setResetActivityTimeoutState] =
        useState(10);
    const [checkActivityIntervalState, setCheckActivityIntervalState] =
        useState(5);
    const [showEpisodeTitleState, setShowEpisodeTitleState] = useState(true);
    const [showProgressBarState, setShowProgressBarState] = useState(true);
    const [titleAsActivityNameState, setTitleAsActivityNameState] =
        useState(true);
    const [disabledSitesState, setDisabledSitesState] = useState<string[]>([]);
    const [leaderboardOptInState, setLeaderboardOptInState] = useState(false);
    const [telemetryEnabledState, setTelemetryEnabledState] = useState(true);
    const [userStats, setUserStats] = useState<UserStatsStorageData | null>(
        null,
    );
    const [currentAnime, setCurrentAnime] = useState<AnimeState | null>(null);
    const [pendingWatchTimeSeconds, setPendingWatchTimeSeconds] = useState(0);
    const [isBootstrapping, setIsBootstrapping] = useState(true);
    const [isAuthLoading, setIsAuthLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [view, setView] = useState<ViewName>("home");

    const unwatchRefs = useRef<Array<() => void>>([]);

    const refresh = useCallback(async (forceStatsFetch = false) => {
        try {
            const res = await getStatus();
            setIsAuthenticated(res.hasToken);
            setIsGatewayReady(res.isGatewayReady);

            if (res.authError) {
                setError(res.authError);
                setIsAuthLoading(false);
                await browser.storage.local.remove("auth_error");
            } else if (res.hasToken) {
                setIsAuthLoading(false);
                setError(null);
                // Fetch fresh user stats when authenticated, but throttle to once per 60s
                if (forceStatsFetch) {
                    void fetchUserStats();
                } else {
                    const cached = await userStatsStorage.getValue();
                    if (
                        !cached ||
                        Date.now() - (cached.fetchedAt ?? 0) >= 60_000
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

        // Read initial values from storage and bootstrap auth status
        (async () => {
            try {
                const [
                    activityEnabledValue,
                    privacyEnabledValue,
                    resetActivityTimeoutValue,
                    checkActivityIntervalValue,
                    showEpisodeTitleValue,
                    showProgressBarValue,
                    titleAsActivityNameValue,
                    disabledSitesValue,
                    leaderboardOptInValue,
                    telemetryEnabledValue,
                    isGatewayReadyValue,
                    userStatsValue,
                ] = await Promise.all([
                    activityEnabled.getValue(),
                    privacyEnabled.getValue(),
                    resetActivityTimeout.getValue(),
                    checkActivityInterval.getValue(),
                    showEpisodeTitle.getValue(),
                    showProgressBar.getValue(),
                    titleAsActivityName.getValue(),
                    disabledSites.getValue(),
                    leaderboardOptIn.getValue(),
                    telemetryEnabled.getValue(),
                    isGatewayReadyStorage.getValue(),
                    userStatsStorage.getValue(),
                ]);

                if (!mounted) return;

                setActivityEnabledState(activityEnabledValue);
                setPrivacyEnabledState(privacyEnabledValue);
                setResetActivityTimeoutState(resetActivityTimeoutValue);
                setCheckActivityIntervalState(checkActivityIntervalValue);
                setShowEpisodeTitleState(showEpisodeTitleValue);
                setShowProgressBarState(showProgressBarValue);
                setTitleAsActivityNameState(titleAsActivityNameValue);
                setDisabledSitesState(disabledSitesValue ?? []);
                setLeaderboardOptInState(leaderboardOptInValue);
                setTelemetryEnabledState(telemetryEnabledValue);
                setIsGatewayReady(isGatewayReadyValue);
                setUserStats(userStatsValue);

                // Bootstrap auth status by calling refresh() before clearing isBootstrapping
                await refresh(true);
                if (mounted) setIsBootstrapping(false);
            } catch (err) {
                logger.error("[popup] failed to read initial storage", err);
                if (mounted) setIsBootstrapping(false);
            }
        })();

        const unwatchActivity = activityEnabled.watch((value) => {
            setActivityEnabledState(value);
        });
        unwatchRefs.current.push(unwatchActivity);

        const unwatchPrivacy = privacyEnabled.watch((value) => {
            setPrivacyEnabledState(value);
        });
        unwatchRefs.current.push(unwatchPrivacy);

        const unwatchResetTimeout = resetActivityTimeout.watch((value) => {
            setResetActivityTimeoutState(value);
        });
        unwatchRefs.current.push(unwatchResetTimeout);

        const unwatchCheckInterval = checkActivityInterval.watch((value) => {
            setCheckActivityIntervalState(value);
        });
        unwatchRefs.current.push(unwatchCheckInterval);

        const unwatchShowEpisodeTitle = showEpisodeTitle.watch((value) => {
            setShowEpisodeTitleState(value);
        });
        unwatchRefs.current.push(unwatchShowEpisodeTitle);

        const unwatchShowProgressBar = showProgressBar.watch((value) => {
            setShowProgressBarState(value);
        });
        unwatchRefs.current.push(unwatchShowProgressBar);

        const unwatchTitleAsActivityName = titleAsActivityName.watch(
            (value) => {
                setTitleAsActivityNameState(value);
            },
        );
        unwatchRefs.current.push(unwatchTitleAsActivityName);

        const unwatchDisabledSites = disabledSites.watch((value) => {
            setDisabledSitesState(value ?? []);
        });
        unwatchRefs.current.push(unwatchDisabledSites);

        const unwatchLeaderboardOptIn = leaderboardOptIn.watch(
            (value: boolean) => {
                setLeaderboardOptInState(value);
            },
        );
        unwatchRefs.current.push(unwatchLeaderboardOptIn);

        const unwatchTelemetryEnabled = telemetryEnabled.watch(
            (value: boolean) => {
                setTelemetryEnabledState(value);
            },
        );
        unwatchRefs.current.push(unwatchTelemetryEnabled);

        const unwatchUserStats = userStatsStorage.watch(
            (value: UserStatsStorageData | null) => {
                setUserStats(value);
            },
        );
        unwatchRefs.current.push(unwatchUserStats);

        // Watch watchtime accumulator for live pending watchtime display
        const unwatchWatchTimeAccumulator = watchTimeAccumulator.watch(
            (value) => {
                if (value) {
                    setPendingWatchTimeSeconds(
                        Math.floor(value.pendingMs / 1000),
                    );
                }
            },
        );
        unwatchRefs.current.push(unwatchWatchTimeAccumulator);

        // Watch backend JWT - fetch user stats when JWT becomes available
        const unwatchBackendJwt = backendJwt.watch((jwt: string | null) => {
            if (jwt) {
                void fetchUserStats();
            }
        });
        unwatchRefs.current.push(unwatchBackendJwt);

        const unwatchIsGatewayReady = isGatewayReadyStorage.watch((ready) => {
            setIsGatewayReady(ready);
            if (ready) {
                setIsAuthLoading(false);
            }
        });
        unwatchRefs.current.push(unwatchIsGatewayReady);

        // Watch current anime state from background (reactive, no polling)
        const unwatchCurrentAnime = currentAnimeState.watch((anime) => {
            setCurrentAnime(anime);
        });
        unwatchRefs.current.push(unwatchCurrentAnime);

        // Read initial current anime state
        currentAnimeState.getValue().then(setCurrentAnime);

        // Read initial watchtime accumulator
        watchTimeAccumulator.getValue().then((value) => {
            if (value) {
                setPendingWatchTimeSeconds(Math.floor(value.pendingMs / 1000));
            }
        });

        // Reactive storage listener for discord_token and auth_error changes
        const onStorageChanged = (
            changes: Record<string, { newValue?: unknown; oldValue?: unknown }>,
            areaName: string,
        ) => {
            if (areaName !== "local") return;

            if (changes.discord_token) {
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
            }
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

    const toggleActivity = useCallback(
        async (next: boolean) => {
            const previous = activityEnabledState;
            setActivityEnabledState(next);
            try {
                await setActivityEnabled(next);
            } catch (err) {
                logger.error("[popup] failed to update activity flag", err);
                setActivityEnabledState(previous);
                setError(
                    err instanceof Error
                        ? err.message
                        : "Setting update failed.",
                );
            }
        },
        [activityEnabledState],
    );

    const togglePrivacy = useCallback(
        async (next: boolean) => {
            const previous = privacyEnabledState;
            setPrivacyEnabledState(next);
            try {
                await setPrivacyEnabled(next);
            } catch (err) {
                logger.error("[popup] failed to update privacy flag", err);
                setPrivacyEnabledState(previous);
                setError(
                    err instanceof Error
                        ? err.message
                        : "Setting update failed.",
                );
            }
        },
        [privacyEnabledState],
    );

    const updateResetActivityTimeout = useCallback(
        async (next: number) => {
            const previous = resetActivityTimeoutState;
            setResetActivityTimeoutState(next);
            try {
                await setResetActivityTimeout(next);
            } catch (err) {
                logger.error(
                    "[popup] failed to update reset activity timeout",
                    err,
                );
                setResetActivityTimeoutState(previous);
                setError(
                    err instanceof Error
                        ? err.message
                        : "Setting update failed.",
                );
            }
        },
        [resetActivityTimeoutState],
    );

    const updateCheckActivityInterval = useCallback(
        async (next: number) => {
            const previous = checkActivityIntervalState;
            setCheckActivityIntervalState(next);
            try {
                await setCheckActivityInterval(next);
            } catch (err) {
                logger.error(
                    "[popup] failed to update check activity interval",
                    err,
                );
                setCheckActivityIntervalState(previous);
                setError(
                    err instanceof Error
                        ? err.message
                        : "Setting update failed.",
                );
            }
        },
        [checkActivityIntervalState],
    );

    const toggleShowEpisodeTitle = useCallback(
        async (next: boolean) => {
            const previous = showEpisodeTitleState;
            setShowEpisodeTitleState(next);
            try {
                await showEpisodeTitle.setValue(next);
            } catch (err) {
                logger.error(
                    "[popup] failed to update show episode title",
                    err,
                );
                setShowEpisodeTitleState(previous);
            }
        },
        [showEpisodeTitleState],
    );

    const toggleShowProgressBar = useCallback(
        async (next: boolean) => {
            const previous = showProgressBarState;
            setShowProgressBarState(next);
            try {
                await showProgressBar.setValue(next);
            } catch (err) {
                logger.error("[popup] failed to update show progress bar", err);
                setShowProgressBarState(previous);
            }
        },
        [showProgressBarState],
    );

    const toggleTitleAsActivityName = useCallback(
        async (next: boolean) => {
            const previous = titleAsActivityNameState;
            setTitleAsActivityNameState(next);
            try {
                await titleAsActivityName.setValue(next);
            } catch (err) {
                logger.error(
                    "[popup] failed to update title as activity name",
                    err,
                );
                setTitleAsActivityNameState(previous);
            }
        },
        [titleAsActivityNameState],
    );

    const toggleDisabledSite = useCallback(
        async (siteKey: string) => {
            const newDisabled = disabledSitesState.includes(siteKey)
                ? disabledSitesState.filter((s) => s !== siteKey)
                : [...disabledSitesState, siteKey];
            setDisabledSitesState(newDisabled);
            try {
                await disabledSites.setValue(newDisabled);
            } catch (err) {
                logger.error("[popup] failed to update disabled sites", err);
                setDisabledSitesState(disabledSitesState);
            }
        },
        [disabledSitesState],
    );

    const leaderboardSyncIdRef = useRef(0);

    const toggleLeaderboardOptIn = useCallback(
        async (next: boolean) => {
            const previous = leaderboardOptInState;
            const syncId = ++leaderboardSyncIdRef.current;

            // Clear any previous error
            setError(null);

            // Optimistic update: local state and storage first
            setLeaderboardOptInState(next);
            try {
                await leaderboardOptIn.setValue(next);
            } catch (err) {
                if (syncId === leaderboardSyncIdRef.current) {
                    setLeaderboardOptInState(previous);
                }
                logger.error(
                    "[popup] failed to update leaderboard opt-in (local)",
                    err,
                );
                return;
            }

            // Then call API if authenticated
            if (isAuthenticated) {
                try {
                    const updated = await updateLeaderboardOptIn(next);
                    if (syncId === leaderboardSyncIdRef.current) {
                        // Reconcile with server response
                        setLeaderboardOptInState(updated.leaderboardOptIn);
                    }
                } catch (err) {
                    // Rollback on API failure
                    if (syncId === leaderboardSyncIdRef.current) {
                        setLeaderboardOptInState(previous);
                        await leaderboardOptIn.setValue(previous);
                    }
                    logger.error(
                        "[popup] failed to update leaderboard opt-in (API)",
                        err,
                    );
                    // Surface error to UI
                    if (syncId === leaderboardSyncIdRef.current) {
                        setError(
                            err instanceof Error
                                ? err.message
                                : "Failed to update leaderboard preference",
                        );
                    }
                }
            }
        },
        [leaderboardOptInState, isAuthenticated],
    );

    const toggleTelemetryEnabled = useCallback(
        async (next: boolean) => {
            const previous = telemetryEnabledState;
            setTelemetryEnabledState(next);
            try {
                await telemetryEnabled.setValue(next);
            } catch (err) {
                logger.error("[popup] failed to update telemetry enabled", err);
                setTelemetryEnabledState(previous);
            }
        },
        [telemetryEnabledState],
    );

    const refreshUserStats = useCallback(async () => {
        if (isAuthenticated) {
            await fetchUserStats();
        }
    }, [isAuthenticated]);

    return {
        isAuthenticated,
        isGatewayReady,
        activityEnabled: activityEnabledState,
        privacyEnabled: privacyEnabledState,
        resetActivityTimeout: resetActivityTimeoutState,
        checkActivityInterval: checkActivityIntervalState,
        showEpisodeTitle: showEpisodeTitleState,
        showProgressBar: showProgressBarState,
        titleAsActivityName: titleAsActivityNameState,
        disabledSites: disabledSitesState,
        leaderboardOptIn: leaderboardOptInState,
        telemetryEnabled: telemetryEnabledState,
        userStats,
        currentAnime,
        pendingWatchTimeSeconds,
        isBootstrapping,
        isAuthLoading,
        error,
        view,
        setView,
        login,
        logout,
        toggleActivity,
        togglePrivacy,
        updateResetActivityTimeout,
        updateCheckActivityInterval,
        toggleShowEpisodeTitle,
        toggleShowProgressBar,
        toggleTitleAsActivityName,
        toggleDisabledSite,
        toggleLeaderboardOptIn,
        toggleTelemetryEnabled,
        refreshUserStats,
        refresh,
        setError,
    };
}

export type ExtensionStatus = ReturnType<typeof useExtensionStatus>;
