import type { AnimeSite } from "@/lib/types";
import { getStandardVideoStats } from "@/scraper/parser";

const EPISODE_PATH_REGEX = /^\/anime\/[^/]+\/\d+\/?$/;
const TITLE_EPISODE_REGEX = /^(.*?)\s+Episodio\s+(\d+(?:\.\d+)?)/i;

const getAniListId = (): number | undefined => {
    const href = document.querySelector<HTMLAnchorElement>(
        'a[href*="anilist.co/anime/"]',
    )?.href;
    const match = href?.match(/anilist\.co\/anime\/(\d+)/);
    const id = match ? Number(match[1]) : 0;
    return Number.isSafeInteger(id) && id > 0 ? id : undefined;
};

interface TitleAndEpisode {
    title: string | null;
    episode: string | null;
}

const getTitleEpisode = (): TitleAndEpisode => {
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
            coverUrl: null,
            anilistId: getAniListId(),
        };
    },

    getProgressStats: getStandardVideoStats,
};

export default animeunityStrategy;
