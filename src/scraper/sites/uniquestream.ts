import type { AnimeSite } from "@/lib/types";
import { getStandardVideoStats, normalizeText } from "@/scraper/parser";

const WATCH_PATH_REGEX = /^\/watch\/[^/]+\/[^/]+\/?$/;

interface EpisodeInfo {
    episode: string | null;
    episodeName: string | null;
}

const parseWatchTitle = (value: string | null | undefined): EpisodeInfo => {
    const text = normalizeText(value);
    if (!text) return { episode: null, episodeName: null };

    const named = text.match(
        /^(?:E|Episode\s*)\s*(\d+(?:\.\d+)?)\s*[-–—:]\s*(.+)$/i,
    );
    if (named)
        return {
            episode: named[1] ?? null,
            episodeName: named[2]?.trim() || null,
        };
    const numbered = text.match(/^(?:E|Episode\s*)\s*(\d+(?:\.\d+)?)$/i);
    if (numbered) return { episode: numbered[1] ?? null, episodeName: null };
    return { episode: null, episodeName: null };
};

const getVisibleWatchTitle = (): string | null => {
    const h1 = document.querySelector<HTMLElement>(".mp-watch-title");
    if (!h1) return null;
    const clone = h1.cloneNode(true) as HTMLElement;
    for (const element of clone.querySelectorAll(".sr-only")) {
        element.remove();
    }
    return clone.textContent?.replace(/\s+/g, " ").trim() || null;
};

const uniquestreamStrategy: AnimeSite = {
    displayName: "UniqueStream",
    domains: ["anime.uniquestream.net"],
    iframe_src: [],
    coverDomains: ["media.uniquestream.net"],

    getAnimeMetadata: () => {
        if (!WATCH_PATH_REGEX.test(window.location.pathname))
            return { title: null, episode: null, coverUrl: null };

        const parsedTitle = parseWatchTitle(getVisibleWatchTitle());
        const chipText = document
            .querySelector("li.mp-watch-chip--accent")
            ?.textContent?.trim();
        const chipEpisode = chipText?.match(/E\s*(\d+(?:\.\d+)?)/i)?.[1];
        const episodeNumber = chipEpisode ?? parsedTitle.episode;
        const episode = episodeNumber ? `Episode ${episodeNumber}` : null;
        const episodeName =
            parsedTitle.episodeName &&
            parsedTitle.episodeName !== episode &&
            parsedTitle.episodeName !== episodeNumber
                ? parsedTitle.episodeName
                : null;

        const title =
            document.querySelector("a.mp-watch-series")?.textContent?.trim() ||
            document
                .querySelector(".mp-watch-title .sr-only")
                ?.textContent?.trim() ||
            null;
        const coverUrl =
            document
                .querySelector<HTMLMetaElement>('meta[property="og:image"]')
                ?.getAttribute("content")
                ?.trim() ||
            document.querySelector<HTMLImageElement>(
                'img[alt^="Player artwork for "]',
            )?.src ||
            null;

        return {
            title,
            episode,
            episodeName,
            coverUrl,
        };
    },

    getProgressStats: getStandardVideoStats,
};

export default uniquestreamStrategy;
