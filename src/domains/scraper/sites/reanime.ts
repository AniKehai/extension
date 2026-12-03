import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const TITLE_REGEX = /^(.+?)\s+-\s+Episode\s+(\S+)\s+\|\s+Re:ANIME$/i;

const reanimeStrategy: AnimeSite = {
    domains: ["reanime.bz", "reanime.cz", "reanime.wtf"],
    iframe_src: ["flixcloud.cc"],

    getAnimeMetadata: () => {
        if (!/\/watch\//.test(window.location.pathname)) {
            return { title: null, episode: null, coverUrl: null };
        }

        const match = document.title.trim().match(TITLE_REGEX);

        const epParam = new URLSearchParams(window.location.search).get("ep");
        const epFromUrl =
            epParam && /^\d+(\.\d+)?$/.test(epParam) ? epParam : null;

        const title = match?.[1]?.trim();
        const episodeNumber = match?.[2] ?? epFromUrl;

        const episode = episodeNumber ? `Episode ${episodeNumber}` : null;

        const episodeNameElement = document.querySelector<HTMLElement>(
            ".ep-collapse .ep-collapse-inner a.is-playing h3.ep-title",
        );
        const episodeName = episodeNameElement?.textContent
            ?.replace(/^\d+\.\s*/, "")
            ?.trim();

        const coverUrl = document
            .querySelector<HTMLMetaElement>('meta[property="og:image"]')
            ?.content?.trim();

        return {
            title: title || null,
            episode,
            episodeName: episodeName,
            coverUrl: coverUrl || null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default reanimeStrategy;
