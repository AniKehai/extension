import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";
import miruroV2Strategy from "./miruro-v2";

const COVER_SELECTOR =
    'img[src*="anilistcdn/media/anime/cover"][alt]:not([alt=""])';
const EPISODE_LABEL_REGEX = /^Episode\s+(\S+)$/i;
const EPISODE_NUMBER_REGEX = /^\d+(\.\d+)?$/;

const getEpisodeInfo = (): { episode: string; name: string | null } | null => {
    for (const h1 of document.querySelectorAll("h1")) {
        const match = h1.nextElementSibling?.textContent
            ?.trim()
            .match(EPISODE_LABEL_REGEX);
        if (match) {
            return {
                episode: `Episode ${match[1]}`,
                name: h1.textContent?.trim() || null,
            };
        }
    }
    return null;
};

const miruroStrategy: AnimeSite = {
    domains: ["www.miruro.cx", "miruro.to", "www.miruro.to"],
    iframe_src: ["strm.cx", "megaplay.buzz"],

    getAnimeMetadata: () => {
        if (!window.location.pathname.startsWith("/watch/")) {
            return { title: null, episode: null, coverUrl: null };
        }

        const v2Metadata = miruroV2Strategy.getAnimeMetadata();
        const cover = document.querySelector<HTMLImageElement>(COVER_SELECTOR);
        const info = getEpisodeInfo();

        const epParam = new URLSearchParams(window.location.search).get("ep");
        const episodeSource = info
            ? { episode: info.episode, episodeName: info.name }
            : v2Metadata.episode
              ? {
                    episode: v2Metadata.episode,
                    episodeName: v2Metadata.episodeName ?? null,
                }
              : null;
        const episode =
            episodeSource?.episode ??
            (epParam && EPISODE_NUMBER_REGEX.test(epParam)
                ? `Episode ${epParam}`
                : null);
        const episodeName =
            episodeSource?.episodeName && episodeSource.episodeName !== episode
                ? episodeSource.episodeName
                : null;

        return {
            title: (cover?.alt ?? "").trim() || v2Metadata.title,
            episode,
            episodeName,
            coverUrl: cover?.src || v2Metadata.coverUrl,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default miruroStrategy;
