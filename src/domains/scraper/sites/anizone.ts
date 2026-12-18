import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EPISODE_PATH_REGEX = /^\/anime\/[^/]+\/([^/]+)\/?$/;

const anizoneStrategy: AnimeSite = {
    displayName: "AniZone",
    domains: ["anizone.to", "www.anizone.to"],
    iframe_src: [],
    coverDomains: ["anizone.to", "www.anizone.to"],

    getAnimeMetadata: () => {
        const match = window.location.pathname.match(EPISODE_PATH_REGEX);
        if (!match?.[1]) return { title: null, episode: null, coverUrl: null };

        const title =
            document.querySelector("h1 > a")?.textContent?.trim() || null;
        const episodeNumber = decodeURIComponent(match[1]);
        const episode = `Episode ${episodeNumber}`;

        const episodeTitleCandidates = [
            document
                .querySelector<HTMLElement>('[x-text*="displayEpisodeTitle"]')
                ?.textContent?.trim(),
            document
                .querySelector<HTMLElement>("div.space-y-2 > div.text-center")
                ?.textContent?.trim(),
        ];
        const episodeName =
            episodeTitleCandidates.find(
                (candidate) =>
                    candidate &&
                    candidate !== episode &&
                    candidate !== episodeNumber,
            ) ?? null;

        const images = [
            ...document.querySelectorAll<HTMLImageElement>(
                'img[src*="/images/anime/"]',
            ),
        ];
        const cover =
            images.find(
                (image) => image.alt.trim() && !image.src.includes("/snapshot"),
            )?.src ??
            images.find((image) => !image.src.includes("/snapshot"))?.src ??
            null;

        return {
            title,
            episode,
            episodeName,
            coverUrl: cover,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default anizoneStrategy;
