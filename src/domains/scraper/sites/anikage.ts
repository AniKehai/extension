import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const WATCH_PATH_REGEX = /^\/anime\/watch\/[^/]+\/?$/;
const TITLE_EPISODE_PATTERNS = [
    /^(.*?)\s+-\s+Episode\s+(\d+(?:\.\d+)?)\s+-\s+Watch on Anikage$/i,
    /^(.*?)\s+-\s+Watch on Anikage$/i,
];
const GENERIC_EPISODE_TITLE_REGEX = /^Episode\s+\d+(?:\.\d+)?$/i;

const normalizeText = (value: string | null | undefined): string | null => {
    const text = value?.replace(/\s+/g, " ").trim();
    return text || null;
};

const getTitleAndEpisode = (): {
    title: string | null;
    episode: string | null;
} => {
    const raw = normalizeText(document.title);
    if (!raw) return { title: null, episode: null };

    for (const pattern of TITLE_EPISODE_PATTERNS) {
        const match = raw.match(pattern);
        if (!match?.[1]) continue;
        return {
            title: normalizeText(match[1]),
            episode: normalizeText(match[2]),
        };
    }
    return { title: null, episode: null };
};

const getEpisodeTitle = (episode: string): string | null => {
    const heading = normalizeText(document.querySelector("h1")?.textContent);
    if (
        !heading ||
        heading === episode ||
        GENERIC_EPISODE_TITLE_REGEX.test(heading)
    )
        return null;
    return heading;
};

const anikageStrategy: AnimeSite = {
    displayName: "Anikage",
    domains: ["anikage.cc"],
    iframe_src: [],

    getAnimeMetadata: () => {
        if (!WATCH_PATH_REGEX.test(window.location.pathname))
            return { title: null, episode: null, coverUrl: null };

        const page = getTitleAndEpisode();
        const episodeNumber =
            normalizeText(
                new URLSearchParams(window.location.search).get("ep"),
            ) ?? page.episode;
        if (!page.title || !episodeNumber)
            return { title: null, episode: null, coverUrl: null };

        const episode = `Episode ${episodeNumber}`;
        return {
            title: page.title,
            episode,
            episodeName: getEpisodeTitle(episode),
            // The watch page only exposes an episode thumbnail/backdrop, not
            // the series poster. Leave the cover empty so the background can
            // resolve the official AniList cover by title.
            coverUrl: null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default anikageStrategy;
