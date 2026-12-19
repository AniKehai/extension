import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EPISODE_PATH_REGEX = /^\/anime\/([^/]+)\/p-(.+)-(sub|dub)\/?$/;

const mkissaStrategy: AnimeSite = {
    displayName: "MKissa",
    domains: ["mkissa.to"],
    iframe_src: ["filelotion.fyi"],
    coverDomains: ["aln.youtube-anime.com"],

    getAnimeMetadata: () => {
        const match = window.location.pathname.match(EPISODE_PATH_REGEX);
        if (!match?.[1] || !match[2])
            return { title: null, episode: null, coverUrl: null };

        const [, showId, episodeString] = match;
        const title =
            document
                .querySelector(".episode-current-detail__show-link")
                ?.textContent?.trim() || null;
        const episode = `Episode ${episodeString}`;
        const rawEpisodeName =
            document
                .querySelector(".episode-current-detail__notes")
                ?.textContent?.trim() || null;
        const episodeName =
            rawEpisodeName &&
            rawEpisodeName !== episode &&
            rawEpisodeName !== episodeString
                ? rawEpisodeName
                : null;

        return {
            title,
            episode,
            episodeName,
            coverUrl: showId
                ? `https://aln.youtube-anime.com/mcovers/a_tbs/${showId}/001.webp`
                : null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default mkissaStrategy;
