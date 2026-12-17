import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EPISODE_PATH_REGEX = /^\/anime\/(\d+)\/(\d+)\/(\d+(?:\.\d+)?)\/?$/;

const getCoverUrl = (): string | null => {
    const preload = document
        .querySelector<HTMLLinkElement>(
            'link[rel="preload"][as="image"][href*="/anime/anilist/cover/"]',
        )
        ?.href?.trim();
    if (preload) return preload;

    const cover = [...document.querySelectorAll<HTMLImageElement>("img")].find(
        (image) =>
            (image.currentSrc || image.src).includes("/anime/anilist/cover/"),
    );
    return cover?.currentSrc || cover?.src || null;
};

const getTitle = (): string | null => {
    const metaTitle = document
        .querySelector<HTMLMetaElement>('meta[name="video:series"]')
        ?.content?.trim();
    if (metaTitle) return metaTitle;

    const heading = document.querySelector("h1")?.textContent?.trim();
    if (heading) return heading;

    return (
        document.title
            .match(/^(.*?)\s+-\s+Episode\s+\d+(?:\.\d+)?\s*\|\s*Lunar$/i)?.[1]
            ?.trim() || null
    );
};

const lunarxStrategy: AnimeSite = {
    displayName: "LunarX",
    domains: [
        "lunarx.to",
        "www.lunarx.to",
        "lunarx.cz",
        "www.lunarx.cz",
        "lunarx.lol",
        "www.lunarx.lol",
    ],
    coverDomains: ["lunarx.to", "lunarx.cz", "lunarx.lol"],
    iframe_src: ["flixcloud.cc"],

    getAnimeMetadata: () => {
        const match = window.location.pathname.match(EPISODE_PATH_REGEX);
        if (!match?.[1] || !match[3])
            return { title: null, episode: null, coverUrl: null };

        const anilistId = Number(match[1]);
        return {
            title: getTitle(),
            episode: `Episode ${match[3]}`,
            coverUrl: getCoverUrl(),
            anilistId:
                Number.isSafeInteger(anilistId) && anilistId > 0
                    ? anilistId
                    : undefined,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default lunarxStrategy;
