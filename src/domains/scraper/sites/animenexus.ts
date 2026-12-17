import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const WATCH_PATH_REGEX = /^\/watch\/[^/]+\/[^/]+\/?$/;
const PATH_EPISODE_REGEX = /^episode-(\d+(?:\.\d+)?)(?:-|$)/i;
const TITLE_EPISODE_PATTERNS = [
    /^Watch\s+(.+?)\s*\|\s*EP\s+(\d+(?:\.\d+)?)$/i,
    /^Stream\s*&\s*Watch\s+(.+?)\s+Episode\s+(\d+(?:\.\d+)?)\s+Online/i,
];

const getTitleAndEpisode = (): {
    title: string | null;
    episode: string | null;
} => {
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
            (image.currentSrc || image.src).includes(
                "/storage/app/thumbnails/public/",
            ),
    );
    return poster?.currentSrc || poster?.src || null;
};

const animeNexusStrategy: AnimeSite = {
    displayName: "Anime Nexus",
    domains: ["anime.nexus", "www.anime.nexus"],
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
            coverUrl:
                getPosterUrl() ||
                document
                    .querySelector<HTMLMetaElement>('meta[property="og:image"]')
                    ?.content?.trim() ||
                null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default animeNexusStrategy;
