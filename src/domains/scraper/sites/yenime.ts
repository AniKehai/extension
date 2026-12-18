import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const WATCH_PATH_REGEX = /^\/watch\/[^/]+\/[^/]+\/?$/;

const yenimeStrategy: AnimeSite = {
    domains: ["yenime.net", "www.yenime.net"],
    iframe_src: ["player.yenime.net"],
    coverDomains: ["cdn.myanimelist.net", "s4.anilist.co"],

    getAnimeMetadata: () => {
        if (!WATCH_PATH_REGEX.test(window.location.pathname))
            return { title: null, episode: null, coverUrl: null };

        const series = document
            .querySelector(".watch-anime-name")
            ?.textContent?.trim();
        const title =
            series && series !== "…" && series !== "..." ? series : null;

        const episodeNumber =
            window.location.pathname.split("/")[3]?.trim() || null;
        const episodeLabel = document
            .querySelector(".watch-ep-desc-muted")
            ?.textContent?.trim();
        const episode =
            episodeLabel || (episodeNumber ? `Episode ${episodeNumber}` : null);

        const rawEpisodeName =
            document.querySelector(".watch-ep-title")?.textContent?.trim() ||
            document
                .querySelector(".watch-mobile-ep-title")
                ?.textContent?.trim() ||
            null;
        const episodeName =
            rawEpisodeName && rawEpisodeName !== episode
                ? rawEpisodeName
                : null;

        const coverUrl =
            document.querySelector<HTMLImageElement>(".watch-anime-avatar img")
                ?.src || null;

        return {
            title,
            episode,
            episodeName,
            coverUrl,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default yenimeStrategy;
