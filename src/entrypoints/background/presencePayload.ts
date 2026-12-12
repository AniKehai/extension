import { resolveCoverUrl } from "@/domains/anilist";
import type { getRawState } from "@/domains/playback";
import { strategyByKey } from "@/domains/scraper";
import {
    MAX_EPISODE_LENGTH,
    MAX_EPISODE_NAME_LENGTH,
    MAX_TITLE_LENGTH,
    sanitizeCoverUrl,
    sanitizeString,
} from "@/shared/sanitize";
import {
    privacyEnabled,
    showEpisodeTitle,
    showProgressBar,
    titleAsActivityName,
} from "@/shared/storage";
import type { AnimeState } from "@/shared/types";

export async function buildResolvedPayload(
    rawState: ReturnType<typeof getRawState>,
): Promise<AnimeState | null> {
    if (!rawState.title) return null;

    const [
        privacyEnabledValue,
        showEpisodeTitleValue,
        titleAsActivityNameValue,
        showProgressBarValue,
    ] = await Promise.all([
        privacyEnabled.getValue(),
        showEpisodeTitle.getValue(),
        titleAsActivityName.getValue(),
        showProgressBar.getValue(),
    ]);

    const privacy = privacyEnabledValue === true;
    const showEpisode = showEpisodeTitleValue !== false;
    const useTitleAsActivity = titleAsActivityNameValue !== false;
    const showProgress = showProgressBarValue !== false;

    if (privacy) {
        const resolved: AnimeState = {
            title: "Anime",
            episode: "Private Session",
            episodeName: undefined,
            coverUrl: "",
            isPaused: rawState.isPaused,
            currentMs: 0,
            durationMs: 0,
            activityName: "Anime",
            siteKey: undefined,
            siteName: undefined,
            pageUrl: undefined,
            updatedAt: undefined,
        };
        return resolved;
    }

    const resolvedCoverUrl = await resolveCoverUrl(
        rawState.coverUrl,
        rawState.title,
        rawState.anilistId,
    ).catch(() => null);

    const sanitizedCoverUrl = sanitizeCoverUrl(resolvedCoverUrl);

    const sanitizedTitle = sanitizeString(
        rawState.title ?? "",
        MAX_TITLE_LENGTH,
    );

    const sanitizedEpisode = sanitizeString(
        rawState.episode ?? "",
        MAX_EPISODE_LENGTH,
    );

    const sanitizedEpisodeName =
        showEpisode && rawState.episodeName
            ? sanitizeString(rawState.episodeName, MAX_EPISODE_NAME_LENGTH)
            : undefined;

    const resolved: AnimeState = {
        title: sanitizedTitle,
        episode: sanitizedEpisode,
        episodeName: sanitizedEpisodeName,
        coverUrl: sanitizedCoverUrl ?? "",
        isPaused: rawState.isPaused,
        // Preserve timestamps even when paused so the popup progress bar
        // and elapsed-time ticking stay accurate on pause.
        currentMs: rawState.currentMs,
        durationMs: rawState.durationMs,
        showProgress,
        activityName:
            useTitleAsActivity && sanitizedTitle ? sanitizedTitle : "Anime",
        siteKey: rawState.siteKey ?? undefined,
        siteName: rawState.siteKey
            ? strategyByKey[rawState.siteKey]?.displayName
            : undefined,
        pageUrl: rawState.pageUrl ?? undefined,
        updatedAt: rawState.updatedAt,
    };

    return resolved;
}
