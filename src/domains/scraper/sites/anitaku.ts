import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const anitakuStrategy: AnimeSite = {
    displayName: "Anitaku",
    domains: ["anitaku.io"],
    iframe_src: ["www.blogger.com", "youtube.googleapis.com"],
    coverDomains: ["anitaku.io"],

    getAnimeMetadata: () => {
        const headline = document
            .querySelector('h1.entry-title[itemprop="headline"]')
            ?.textContent?.trim();
        if (!headline) return { title: null, episode: null, coverUrl: null };

        const title =
            document
                .querySelector("#singlepisode .headlist .det h2 a")
                ?.textContent?.trim() ||
            document
                .querySelector("#singlepisode .headlist .thumb img")
                ?.getAttribute("title")
                ?.trim() ||
            document
                .querySelector("#singlepisode .headlist .thumb img")
                ?.getAttribute("alt")
                ?.trim() ||
            null;
        const episodeNumber = headline.match(
            /\bEpisode\s+(\d+(?:\.\d+)?)/i,
        )?.[1];
        const episode = episodeNumber ? `Episode ${episodeNumber}` : null;
        const coverUrl =
            document
                .querySelector<HTMLMetaElement>('meta[property="og:image"]')
                ?.getAttribute("content")
                ?.trim() ||
            document.querySelector<HTMLImageElement>(
                "#singlepisode .headlist .thumb img",
            )?.src ||
            null;

        return {
            title,
            episode,
            episodeName: null,
            coverUrl,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default anitakuStrategy;
