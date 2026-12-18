import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const animeggStrategy: AnimeSite = {
    domains: ["animegg.org", "www.animegg.org"],
    coverDomains: ["vidcache.net"],
    iframe_src: [],

    getAnimeMetadata: () => {
        const title =
            document
                .querySelector('.titleep h1 a[href^="/series/"]')
                ?.textContent?.trim() || null;
        const episode =
            document.querySelector(".titleep .e4tit")?.textContent?.trim() ||
            null;
        const frame = document.querySelector<HTMLIFrameElement>("iframe.video");
        const cover =
            frame?.contentDocument
                ?.querySelector<HTMLMetaElement>('meta[property="og:image"]')
                ?.getAttribute("content")
                ?.trim() || null;

        return {
            title,
            episode,
            episodeName: null,
            coverUrl: cover,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default animeggStrategy;
