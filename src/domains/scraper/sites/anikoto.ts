import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const anikotoStrategy: AnimeSite = {
    domains: [
        "anikototv.bz",
        "anikototv.se",
        "anikoto.me",
        "anikoto.net",
        "anikoto.cz",
    ],
    iframe_src: ["vidtube.site", "megaplay.buzz", "viswish.live"],

    getAnimeMetadata: () => {
        const titleElement = document.querySelector("h1.title");
        const episodeElement = document.querySelector(".tip b");
        const episodeNameElement = document.querySelector(
            "#w-episodes .ep-range a.active .d-title",
        );
        const imageElement = document.querySelector(
            "#w-info .binfo .poster img",
        ) as HTMLImageElement;

        const title = titleElement?.textContent?.trim();
        const episode = episodeElement?.textContent?.trim();
        const episodeName = episodeNameElement?.textContent?.trim();
        const coverUrl = imageElement?.src;

        return {
            title: title ?? null,
            episode: episode ?? null,
            episodeName:
                episodeName && episode !== episodeName ? episodeName : null,
            coverUrl: coverUrl ?? null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default anikotoStrategy;
