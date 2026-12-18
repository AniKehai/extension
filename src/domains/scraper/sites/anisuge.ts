import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EPISODE_PATH_REGEX = /^\/anime\/[^/]+\/ep-([^/]+)\/?$/;

const anisugeStrategy: AnimeSite = {
    displayName: "AnimeSuge",
    domains: ["anisuge.tv", "www.anisuge.tv", "suge.to", "www.suge.to"],
    iframe_src: ["megaplay.buzz"],

    getAnimeMetadata: () => {
        const match = window.location.pathname.match(EPISODE_PATH_REGEX);
        if (!match?.[1]) return { title: null, episode: null, coverUrl: null };

        const title =
            document
                .querySelector('#media-info h1[itemprop="name"]')
                ?.textContent?.trim() ||
            document.querySelector(".title[data-jp]")?.textContent?.trim() ||
            null;
        const cover =
            document
                .querySelector<HTMLImageElement>(
                    '#media-info .poster img[itemprop="image"]',
                )
                ?.getAttribute("src")
                ?.trim() || null;

        return {
            title,
            episode: `Episode ${match[1]}`,
            episodeName: null,
            coverUrl: cover,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default anisugeStrategy;
