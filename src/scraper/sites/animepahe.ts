import type { AnimeSite } from "@/lib/types";
import { getStandardVideoStats } from "@/scraper/parser";

const animepaheStrategy: AnimeSite = {
    domains: ["animepahe.pw"],
    iframe_src: ["kwik.cx"],

    getAnimeMetadata: () => {
        const titleElement = document.querySelector(".theatre-info h1 a");
        const episodeElement = document.querySelector("#episodeMenu");
        const title = titleElement?.textContent?.trim();
        const episode = episodeElement?.textContent?.trim();
        const aniListIdElement = document.querySelector(
            'meta[name="anilist"]',
        ) as HTMLMetaElement;
        const aniListId = parseInt(aniListIdElement?.content, 10);

        return {
            title,
            episode,
            coverUrl: null,
            anilistId: aniListId > 0 ? aniListId : undefined,
        };
    },

    getProgressStats: getStandardVideoStats,
};

export default animepaheStrategy;
