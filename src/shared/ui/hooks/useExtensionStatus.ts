import { useCallback, useEffect, useRef, useState } from "react";
import { browser } from "wxt/browser";
import {
    showActivityButtons,
    showEpisodeTitle,
    showProgressBar,
    titleAsActivityName,
} from "@/domains/customization";
import { fetchDiscordUser } from "@/domains/discord";
import { logger } from "@/shared/logger";
import {
    activityEnabled,
    checkActivityInterval,
    currentAnimeState,
    customDomains,
    disabledSites,
    leaderboardOptIn,
    privacyEnabled,
    resetActivityTimeout,
    telemetryEnabled,
} from "@/shared/storage";
import { captureError, setSentryUser } from "@/utils/sentry";
import type { AnimeState, ViewName } from "../../../shared/types";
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
        useState(false);
    const [showActivityButtonsState, setShowActivityButtonsState] =
        useState(true);
    const [disabledSitesState, setDisabledSitesState] = useState<string[]>([]);
    const [customDomainsState, setCustomDomainsState] = useState<
        Record<string, string>
    >({});
    const [leaderboardOptInState, setLeaderboardOptInState] = useState(false);
    const [telemetryEnabledState, setTelemetryEnabledState] = useState(true);
    const [currentAnime, setCurrentAnime] = useState<AnimeState | null>(null);
    const [isBootstrapping, setIsBootstrapping] = useState(true);
    const [isAuthLoading, setIsAuthLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [view, setView] = useState<ViewName>("home");

    const unwatchRefs = useRef<Array<() => void>>([]);

    const refresh = useCallback(async () => {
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
            }
        } catch (err) {
            logger.error("[popup] failed to read status", err);
            captureError(err, {
                entrypoint: "popup",
                action: "read_status",
                site: window.location.hostname,
            });
        } finally {
            setIsBootstrapping(false);
        }
    }, []);

    useEffect(() => {
        refresh();

        // Read initial values from storage
        activityEnabled.getValue().then(setActivityEnabledState);
        privacyEnabled.getValue().then(setPrivacyEnabledState);
        resetActivityTimeout.getValue().then(setResetActivityTimeoutState);
        checkActivityInterval.getValue().then(setCheckActivityIntervalState);
        showEpisodeTitle.getValue().then(setShowEpisodeTitleState);
        showProgressBar.getValue().then(setShowProgressBarState);
        titleAsActivityName.getValue().then(setTitleAsActivityNameState);
        showActivityButtons.getValue().then(setShowActivityButtonsState);
        disabledSites.getValue().then((v) => setDisabledSitesState(v ?? []));
        customDomains.getValue().then((v) => setCustomDomainsState(v ?? {}));
        leaderboardOptIn.getValue().then(setLeaderboardOptInState);
        telemetryEnabled.getValue().then(setTelemetryEnabledState);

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

        const unwatchShowActivityButtons = showActivityButtons.watch(
            (value) => {
                setShowActivityButtonsState(value);
            },
        );
        unwatchRefs.current.push(unwatchShowActivityButtons);

        const unwatchDisabledSites = disabledSites.watch((value) => {
            setDisabledSitesState(value ?? []);
        });
        unwatchRefs.current.push(unwatchDisabledSites);

        const unwatchCustomDomains = customDomains.watch((value) => {
            setCustomDomainsState(value ?? {});
        });
        unwatchRefs.current.push(unwatchCustomDomains);

        const unwatchLeaderboardOptIn = leaderboardOptIn.watch((value) => {
            setLeaderboardOptInState(value);
        });
        unwatchRefs.current.push(unwatchLeaderboardOptIn);

        const unwatchTelemetryEnabled = telemetryEnabled.watch((value) => {
            setTelemetryEnabledState(value);
        });
        unwatchRefs.current.push(unwatchTelemetryEnabled);

        // Watch current anime state from background (reactive, no polling)
        const unwatchCurrentAnime = currentAnimeState.watch((anime) => {
            setCurrentAnime(anime);
        });
        unwatchRefs.current.push(unwatchCurrentAnime);

        // Read initial current anime state
        currentAnimeState.getValue().then(setCurrentAnime);

        return () => {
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
            const user = await fetchDiscordUser();
            if (user) {
                setSentryUser({ id: user.id, username: user.username });
            }
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong.",
            );
            setIsAuthLoading(false);
        }
    }, [refresh]);

    const logout = useCallback(async () => {
        await logoutDiscord();
        setSentryUser(null);
        setIsAuthenticated(false);
        setIsGatewayReady(false);
        setCurrentAnime(null);
        setView("home");
    }, []);

    const toggleActivity = useCallback(
        async (next: boolean) => {
            const previous = activityEnabledState;
            setActivityEnabledState(next);
            try {
                await setActivityEnabled(next);
            } catch (err) {
                logger.error("[popup] failed to update activity flag", err);
                captureError(err, {
                    entrypoint: "popup",
                    action: "update_activity_flag",
                    site: window.location.hostname,
                });
                setActivityEnabledState(previous);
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
                captureError(err, {
                    entrypoint: "popup",
                    action: "update_privacy_flag",
                    site: window.location.hostname,
                });
                setPrivacyEnabledState(previous);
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
                captureError(err, {
                    entrypoint: "popup",
                    action: "update_reset_activity_timeout",
                    site: window.location.hostname,
                });
                setResetActivityTimeoutState(previous);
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
                captureError(err, {
                    entrypoint: "popup",
                    action: "update_check_activity_interval",
                    site: window.location.hostname,
                });
                setCheckActivityIntervalState(previous);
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
                captureError(err, {
                    entrypoint: "popup",
                    action: "update_show_episode_title",
                    site: window.location.hostname,
                });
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
                captureError(err, {
                    entrypoint: "popup",
                    action: "update_show_progress_bar",
                    site: window.location.hostname,
                });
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
                captureError(err, {
                    entrypoint: "popup",
                    action: "update_title_as_activity_name",
                    site: window.location.hostname,
                });
                setTitleAsActivityNameState(previous);
            }
        },
        [titleAsActivityNameState],
    );

    const toggleShowActivityButtons = useCallback(
        async (next: boolean) => {
            const previous = showActivityButtonsState;
            setShowActivityButtonsState(next);
            try {
                await showActivityButtons.setValue(next);
            } catch (err) {
                logger.error(
                    "[popup] failed to update show activity buttons",
                    err,
                );
                captureError(err, {
                    entrypoint: "popup",
                    action: "update_show_activity_buttons",
                    site: window.location.hostname,
                });
                setShowActivityButtonsState(previous);
            }
        },
        [showActivityButtonsState],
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
                captureError(err, {
                    entrypoint: "popup",
                    action: "update_disabled_sites",
                    site: window.location.hostname,
                });
                setDisabledSitesState(disabledSitesState);
            }
        },
        [disabledSitesState],
    );

    const addCustomDomain = useCallback(
        async (domain: string, siteKey: string) => {
            const newDomains = { ...customDomainsState, [domain]: siteKey };
            setCustomDomainsState(newDomains);
            try {
                await customDomains.setValue(newDomains);
                await browser.runtime.sendMessage({
                    type: "REREGISTER_CUSTOM_DOMAINS",
                });
            } catch (err) {
                logger.error("[popup] failed to add custom domain", err);
                captureError(err, {
                    entrypoint: "popup",
                    action: "add_custom_domain",
                    site: window.location.hostname,
                });
                setCustomDomainsState(customDomainsState);
            }
        },
        [customDomainsState],
    );

    const removeCustomDomain = useCallback(
        async (domain: string) => {
            const newDomains = { ...customDomainsState };
            delete newDomains[domain];
            setCustomDomainsState(newDomains);
            try {
                await customDomains.setValue(newDomains);
                await browser.runtime.sendMessage({
                    type: "REREGISTER_CUSTOM_DOMAINS",
                });
            } catch (err) {
                logger.error("[popup] failed to remove custom domain", err);
                captureError(err, {
                    entrypoint: "popup",
                    action: "remove_custom_domain",
                    site: window.location.hostname,
                });
                setCustomDomainsState(customDomainsState);
            }
        },
        [customDomainsState],
    );

    const toggleLeaderboardOptIn = useCallback(
        async (next: boolean) => {
            const previous = leaderboardOptInState;
            setLeaderboardOptInState(next);
            try {
                await leaderboardOptIn.setValue(next);
            } catch (err) {
                logger.error(
                    "[popup] failed to update leaderboard opt-in",
                    err,
                );
                captureError(err, {
                    entrypoint: "popup",
                    action: "update_leaderboard_opt_in",
                    site: window.location.hostname,
                });
                setLeaderboardOptInState(previous);
            }
        },
        [leaderboardOptInState],
    );

    const toggleTelemetryEnabled = useCallback(
        async (next: boolean) => {
            const previous = telemetryEnabledState;
            setTelemetryEnabledState(next);
            try {
                await telemetryEnabled.setValue(next);
            } catch (err) {
                logger.error("[popup] failed to update telemetry enabled", err);
                captureError(err, {
                    entrypoint: "popup",
                    action: "update_telemetry_enabled",
                    site: window.location.hostname,
                });
                setTelemetryEnabledState(previous);
            }
        },
        [telemetryEnabledState],
    );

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
        showActivityButtons: showActivityButtonsState,
        disabledSites: disabledSitesState,
        customDomains: customDomainsState,
        leaderboardOptIn: leaderboardOptInState,
        telemetryEnabled: telemetryEnabledState,
        currentAnime,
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
        toggleShowActivityButtons,
        toggleDisabledSite,
        addCustomDomain,
        removeCustomDomain,
        toggleLeaderboardOptIn,
        toggleTelemetryEnabled,
    };
}

export type ExtensionStatus = ReturnType<typeof useExtensionStatus>;
