import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EPISODE_PATH_REGEX = /^\/anime\/(\d+)\/(\d+)\/(\d+(?:\.\d+)?)\/?$/;
const ANILIST_COVER_REGEX =
    /\/anime\/anilist\/cover\/(?:medium|large)\/([^/?#]+)$/;

const getSiteCoverUrl = (): string | null => {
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

const getCoverUrl = (): string | null => {
    const cover = getSiteCoverUrl();
    const match = cover?.match(ANILIST_COVER_REGEX);
    if (!match?.[1]) return null;

    // LunarX's cover proxy rejects requests without a site referer, and the
    // extension renders covers with referrerPolicy="no-referrer". Use the
    // underlying AniList asset instead.
    return `https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/${match[1]}`;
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

const getEpisodeTitle = (): string | null => {
    const label = document.querySelector<HTMLSpanElement>(
        "span.min-w-0.truncate.italic",
    );
    const title = label?.textContent?.replace(/\s+/g, " ").trim();
    if (title) return title;

    const heading = document.querySelector<HTMLHeadingElement>(
        "h2.mt-3.line-clamp-2",
    );
    return heading?.textContent?.replace(/\s+/g, " ").trim() || null;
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
    directVideo: true,
    iframe_src: ["flixcloud.cc"],

    getAnimeMetadata: () => {
        const match = window.location.pathname.match(EPISODE_PATH_REGEX);
        if (!match?.[1] || !match[3])
            return { title: null, episode: null, coverUrl: null };

        const anilistId = Number(match[1]);
        const episodeName = getEpisodeTitle();
        return {
            title: getTitle(),
            episode: `Episode ${match[3]}`,
            episodeName:
                episodeName && episodeName !== `Episode ${match[3]}`
                    ? episodeName
                    : null,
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
