import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const aniwaveStrategy: AnimeSite = {
    domains: ["aniwave.ms"],
    coverDomains: ["aniwave.ms"],
    iframe_src: ["zokoanime.video", "megaplay.buzz"],

    getAnimeMetadata: () => {
        const title = document.querySelector(".anisc-detail .film-name a");
        const active = document.querySelector(".ss-list .ep-item.active");
        const number =
            active?.getAttribute("data-number")?.trim() ||
            document
                .querySelector("#ani_detail")
                ?.getAttribute("data-episode-number")
                ?.trim();
        const episode = number
            ? `Episode ${number}`
            : document.querySelector(".server-notice b")?.textContent?.trim();
        const name =
            active?.querySelector(".ep-name")?.textContent?.trim() ||
            active?.getAttribute("title")?.trim();
        const poster = document.querySelector<HTMLImageElement>(
            ".anisc-poster .film-poster img",
        );

        return {
            title:
                title?.textContent?.trim() ||
                title?.getAttribute("data-en")?.trim() ||
                null,
            episode: episode || null,
            episodeName:
                name && name !== number && name !== episode ? name : null,
            coverUrl:
                poster?.src ||
                document
                    .querySelector('meta[property="og:image"]')
                    ?.getAttribute("content") ||
                null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default aniwaveStrategy;
