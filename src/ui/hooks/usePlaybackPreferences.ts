import { useCallback, useEffect, useState } from "react";
import {
    browserAllowsAnalytics,
    updateAnalytics,
} from "@/shared/analyticsConsent";
import {
    activityEnabled,
    checkActivityInterval,
    disabledSites,
    privacyEnabled,
    resetActivityTimeout,
    telemetryEnabled,
} from "@/shared/storage";
import {
    showEpisodeTitle,
    showProgressBar,
    titleAsActivityName,
} from "@/shared/storage/preferences";
import {
    setActivityEnabled,
    setCheckActivityInterval,
    setPrivacyEnabled,
    setResetActivityTimeout,
} from "../lib/runtime-messages";
import { usePreference } from "./usePreference";

export function usePlaybackPreferences(setError: (message: string) => void) {
    const [activityEnabledState, toggleActivity] = usePreference(
        activityEnabled,
        true,
        setError,
        setActivityEnabled,
    );
    const [privacyEnabledState, togglePrivacy] = usePreference(
        privacyEnabled,
        false,
        setError,
        setPrivacyEnabled,
    );
    const [resetActivityTimeoutState, updateResetActivityTimeout] =
        usePreference(
            resetActivityTimeout,
            10,
            setError,
            setResetActivityTimeout,
        );
    const [checkActivityIntervalState, updateCheckActivityInterval] =
        usePreference(
            checkActivityInterval,
            5,
            setError,
            setCheckActivityInterval,
        );
    const [showEpisodeTitleState, toggleShowEpisodeTitle] = usePreference(
        showEpisodeTitle,
        true,
        setError,
    );
    const [showProgressBarState, toggleShowProgressBar] = usePreference(
        showProgressBar,
        true,
        setError,
    );
    const [titleAsActivityNameState, toggleTitleAsActivityName] = usePreference(
        titleAsActivityName,
        true,
        setError,
    );
    const [telemetryEnabledState, toggleTelemetryEnabled] = usePreference(
        telemetryEnabled,
        false,
        setError,
        updateAnalytics,
    );
    const [granted, setGranted] = useState(
        import.meta.env.BROWSER !== "firefox",
    );
    useEffect(() => {
        if (import.meta.env.BROWSER !== "firefox") return;
        let revision = 0;
        const refresh = () => {
            const current = ++revision;
            void browserAllowsAnalytics()
                .catch(() => false)
                .then((ok) => {
                    if (current === revision) setGranted(ok);
                });
        };
        browser.permissions.onAdded.addListener(refresh);
        browser.permissions.onRemoved.addListener(refresh);
        refresh();
        return () => {
            revision++;
            browser.permissions.onAdded.removeListener(refresh);
            browser.permissions.onRemoved.removeListener(refresh);
        };
    }, []);
    const [disabledSitesState, setDisabledSitesState] = usePreference(
        disabledSites,
        [] as string[],
        setError,
    );
    const toggleDisabledSite = useCallback(
        (site: string) =>
            setDisabledSitesState(
                disabledSitesState.includes(site)
                    ? disabledSitesState.filter((entry) => entry !== site)
                    : [...disabledSitesState, site],
            ),
        [disabledSitesState, setDisabledSitesState],
    );
    return {
        activityEnabled: activityEnabledState,
        privacyEnabled: privacyEnabledState,
        resetActivityTimeout: resetActivityTimeoutState,
        checkActivityInterval: checkActivityIntervalState,
        showEpisodeTitle: showEpisodeTitleState,
        showProgressBar: showProgressBarState,
        titleAsActivityName: titleAsActivityNameState,
        disabledSites: disabledSitesState,
        telemetryEnabled: granted && telemetryEnabledState,
        toggleActivity,
        togglePrivacy,
        updateResetActivityTimeout,
        updateCheckActivityInterval,
        toggleShowEpisodeTitle,
        toggleShowProgressBar,
        toggleTitleAsActivityName,
        toggleDisabledSite,
        toggleTelemetryEnabled,
    };
}
