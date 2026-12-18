import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const animeggStrategy: AnimeSite = {
    domains: ["animegg.org", "www.animegg.org"],
    iframe_src: [],

    getAnimeMetadata: () => {
        const title =
            document
                .querySelector('.titleep h1 a[href^="/series/"]')
                ?.textContent?.trim() || null;
        const episode =
            document.querySelector(".titleep .e4tit")?.textContent?.trim() ||
            null;

        return {
            title,
            episode,
            episodeName: null,
            // The embed's og:image is the episode preview, not the series
            // cover. Leave this empty so the background resolves the
            // official AniList cover by title.
            coverUrl: null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default animeggStrategy;
