import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EPISODE_PATH_REGEX =
    /^\/anime\/[^/]+\/staffel-\d+\/episode-(\d+(?:\.\d+)?)\/?$/;

const aniworldStrategy: AnimeSite = {
    displayName: "AniWorld",
    domains: ["aniworld.to"],
    iframe_src: [
        "voe.sx",
        "allisonargueworker.com",
        "myvidplay.com",
        "playmogo.com",
        "filemoon.to",
        "bxpway.org",
        "vidmoly.biz",
    ],

    getAnimeMetadata: () => {
        const match = window.location.pathname.match(EPISODE_PATH_REGEX);
        if (!match?.[1])
            return {
                title: null,
                episode: null,
                episodeName: null,
                coverUrl: null,
            };

        const title =
            document
                .querySelector(".series-info-card__title")
                ?.textContent?.trim() ||
            document
                .querySelector(".episode-title__context")
                ?.textContent?.split("·")[0]
                ?.trim() ||
            null;
        const episode = `Episode ${match[1]}`;
        const episodeName =
            document
                .querySelector(".episode-title__main")
                ?.textContent?.trim() ||
            document
                .querySelector(".episode-title__alt")
                ?.textContent?.trim() ||
            null;

        return {
            title,
            episode,
            episodeName:
                episodeName && episodeName !== episode ? episodeName : null,
            coverUrl:
                document
                    .querySelector<HTMLMetaElement>('meta[property="og:image"]')
                    ?.content?.trim() ||
                document.querySelector<HTMLImageElement>(
                    'img[src*="/media/images/backdrop/"]',
                )?.src ||
                null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default aniworldStrategy;
