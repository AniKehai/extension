import { decodeEpisode, getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EPISODE_PATH_REGEX = /^\/anime\/[^/]+\/([^/]+)\/?$/;

const anizoneStrategy: AnimeSite = {
    displayName: "AniZone",
    domains: ["anizone.to"],
    iframe_src: [],

    getAnimeMetadata: () => {
        const match = window.location.pathname.match(EPISODE_PATH_REGEX);
        if (!match?.[1]) return { title: null, episode: null, coverUrl: null };

        const title =
            document.querySelector("h1 > a")?.textContent?.trim() || null;
        const episodeNumber = decodeEpisode(match[1]);
        if (!episodeNumber)
            return { title: null, episode: null, coverUrl: null };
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

        return {
            title,
            episode,
            episodeName,
            // The page's /images/anime/ images include snapshot/preview art
            // and are not a reliable series poster. Leave the cover empty so
            // the background resolves the official AniList cover by title.
            coverUrl: null,
        };
    },

    getProgressStats: getStandardVideoStats,
};

export default anizoneStrategy;
