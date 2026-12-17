import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const animeSaturnStrategy: AnimeSite = {
    displayName: "AnimeSaturn",
    domains: ["animesaturn.net", "www.animesaturn.net"],
    iframe_src: ["play.saturncdn.net"],

    getAnimeMetadata: () => {
        const match = window.location.pathname.match(
            /^\/anime\/[^/]+\/ep-(\d+(?:-\d+)?)\/?$/,
        );
        if (!match) return { title: null, episode: null, coverUrl: null };

        const title =
            document
                .querySelector("a.player-card__title")
                ?.textContent?.replace(/\s*\(ITA\)\s*$/, "")
                .trim() ?? null;

        return {
            title,
            episode: `Episode ${match[1]?.replace("-", ".")}`,
            coverUrl:
                document.querySelector<HTMLImageElement>(
                    'img[src*="/locandine/"]',
                )?.src ?? null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default animeSaturnStrategy;
