import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EPISODE_PATH_REGEX = /^\/anime\/[^/]+\/\d+\/?$/;
const TITLE_EPISODE_REGEX = /^(.*?)\s+Episodio\s+(\d+(?:\.\d+)?)/i;

const getTitleEpisode = (): {
    title: string | null;
    episode: string | null;
} => {
    for (const source of [
        document.title,
        document.querySelector<HTMLMetaElement>('meta[property="og:title"]')
            ?.content,
    ]) {
        const match = source?.match(TITLE_EPISODE_REGEX);
        if (match?.[1] && match[2]) {
            return {
                title: match[1].trim() || null,
                episode: `Episode ${match[2]}`,
            };
        }
    }
    return { title: null, episode: null };
};

const animeunityStrategy: AnimeSite = {
    displayName: "AnimeUnity",
    domains: ["animeunity.cx", "animeunity.cv"],
    iframe_src: ["vixcloud.cc", "vixcloud.co"],

    getAnimeMetadata: () => {
        if (!EPISODE_PATH_REGEX.test(window.location.pathname)) {
            return { title: null, episode: null, coverUrl: null };
        }

        const titleEpisode = getTitleEpisode();
        const title =
            document.querySelector("h1")?.textContent?.trim() ||
            titleEpisode.title;

        return {
            title: title || null,
            episode: titleEpisode.episode,
            episodeName: null,
            coverUrl:
                document
                    .querySelector<HTMLMetaElement>('meta[property="og:image"]')
                    ?.content?.trim() ||
                document.querySelector<HTMLImageElement>(
                    'img[src*="img.animeunity.cv/anime/"]',
                )?.src ||
                null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default animeunityStrategy;
