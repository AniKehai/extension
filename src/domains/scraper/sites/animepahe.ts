import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const animepaheStrategy: AnimeSite = {
    domains: ["animepahe.pw"],
    iframe_src: ["kwik.cx"],

    getAnimeMetadata: () => {
        const titleElement = document.querySelector(".theatre-info h1 a");
        const episodeElement = document.querySelector("#episodeMenu");
        const title = titleElement?.textContent?.trim();
        const episode = episodeElement?.textContent?.trim();
        const anilistIdElement = document.querySelector(
            'meta[name="anilist"]',
        ) as HTMLMetaElement;
        const anilistId = parseInt(anilistIdElement?.content, 10);

        return {
            title,
            episode,
            coverUrl: null,
            anilistId: anilistId > 0 ? anilistId : undefined,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default animepaheStrategy;
