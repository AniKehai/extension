import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const miruroV2Strategy: AnimeSite = {
    domains: ["miruro.cx"],
    iframe_src: ["strm.cx", "megaplay.buzz"],

    getAnimeMetadata: () => {
        const titleElement = document.querySelector(".watch-anime-title");
        const episodeElement =
            document.querySelector(".watch-title-meta span") ??
            document.querySelector(".watch-now-row p span:first-child");
        const episodeNameElement =
            document.querySelector(
                ".episode-card[data-ep-active] .episode-title",
            ) ?? document.querySelector(".watch-now-row h1");
        const imageElement =
            document.querySelector<HTMLImageElement>(".watch-show-cover img") ??
            document.querySelector<HTMLImageElement>(
                ".watch-description img[data-cover-target]",
            );

        const title = titleElement?.textContent?.trim();
        const episode = episodeElement?.textContent?.trim();
        const episodeName = episodeNameElement?.textContent?.trim();
        const coverUrl = imageElement?.src;

        return {
            title: title ?? null,
            episode: episode ?? null,
            episodeName:
                episodeName && episode !== episodeName && title !== episodeName
                    ? episodeName
                    : null,
            coverUrl: coverUrl ?? null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default miruroV2Strategy;
