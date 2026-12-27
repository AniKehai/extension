import type { AnimeSite } from "@/lib/types";
import { getStandardVideoStats } from "@/scraper/parser";

const WATCH_PATH_REGEX = /^\/watch\/[^/]+\/[^/]+\/?$/;
const PATH_EPISODE_REGEX = /^episode-(\d+(?:\.\d+)?)(?:-|$)/i;
const TITLE_EPISODE_PATTERNS = [
    /^Watch\s+(.+?)\s*\|\s*EP\s+(\d+(?:\.\d+)?)$/i,
    /^Stream\s*&\s*Watch\s+(.+?)\s+Episode\s+(\d+(?:\.\d+)?)\s+Online/i,
];

interface TitleAndEpisode {
    title: string | null;
    episode: string | null;
}

const getTitleAndEpisode = (): TitleAndEpisode => {
    for (const source of [
        document.title,
        document.querySelector<HTMLMetaElement>('meta[property="og:title"]')
            ?.content,
    ]) {
        if (!source) continue;
        for (const pattern of TITLE_EPISODE_PATTERNS) {
            const match = source.match(pattern);
            if (match?.[1] && match[2]) {
                return { title: match[1].trim() || null, episode: match[2] };
            }
        }
    }
    return { title: null, episode: null };
};

const getPosterUrl = (): string | null => {
    const poster = [...document.querySelectorAll<HTMLImageElement>("img")].find(
        (image) =>
            /\/storage\/app\/shows\/public\//.test(
                image.currentSrc || image.src,
            ),
    );
    return poster?.currentSrc || poster?.src || null;
};

const getEpisodeTitle = (): string | null => {
    for (const element of document.querySelectorAll<HTMLSpanElement>(
        "span.text-white.font-medium.truncate",
    )) {
        const title = element.textContent?.replace(/\s+/g, " ").trim();
        if (title && !/^Episode\s+\d+(?:\.\d+)?$/i.test(title)) return title;
    }
    return null;
};

const animenexusStrategy: AnimeSite = {
    displayName: "Anime Nexus",
    domains: ["anime.nexus"],
    coverDomains: ["anime.nexus"],
    iframe_src: [],

    getAnimeMetadata: () => {
        if (!WATCH_PATH_REGEX.test(window.location.pathname))
            return { title: null, episode: null, coverUrl: null };

        const slug =
            window.location.pathname.split("/").filter(Boolean)[2] ?? "";
        const pathEpisode = slug.match(PATH_EPISODE_REGEX)?.[1] ?? null;
        const page = getTitleAndEpisode();
        const episodeNumber = pathEpisode ?? page.episode;
        if (!episodeNumber)
            return { title: null, episode: null, coverUrl: null };

        return {
            title:
                document.querySelector("h1")?.textContent?.trim() ||
                page.title ||
                null,
            episode: `Episode ${episodeNumber}`,
            episodeName: getEpisodeTitle(),
            // The episode page only renders a seek-preview sprite and an
            // episode OG still, not a series poster. Leave the cover empty
            // when no real series poster is present so the background can
            // resolve it from AniList by title.
            coverUrl: getPosterUrl(),
        };
    },

    getProgressStats: getStandardVideoStats,
};

export default animenexusStrategy;
