import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EPISODE_LABEL_REGEX = /^Episode\s+([^\s:]+?)(?::\s*([\s\S]*))?$/i;

const normalizeLabel = (value: string): string =>
    value.replace(/\s+/g, " ").trim();

const getTvdbCoverUrl = (): string | null => {
    const html = document.documentElement.innerHTML;
    const logoMatch = html.match(
        /\\?"clearLogoUrl\\?"\s*,\s*\\?"(https:\/\/artworks\.thetvdb\.com\/[^"\\]+)\\?"/,
    );
    const logoUrl = logoMatch?.[1] ?? null;
    if (!logoUrl) return null;
    return logoUrl.includes("/icons/") || logoUrl.includes("/posters/")
        ? logoUrl
        : null;
};

const getAnilistCoverUrl = (): string | null =>
    document
        .querySelector<HTMLImageElement>(
            'img[src*="anilistcdn/media/anime/cover/"]',
        )
        ?.src?.trim() || null;

const getEpisodeLabel = (): string | null => {
    for (const element of document.querySelectorAll("p")) {
        if (element.textContent?.trim() === "You are Watching") {
            const text = element.nextElementSibling?.textContent;
            return text ? normalizeLabel(text) : null;
        }
    }
    return null;
};

const anidapStrategy: AnimeSite = {
    displayName: "Anidap",
    domains: ["anidap.lol"],
    iframe_src: ["aniembed.se"],

    getAnimeMetadata: () => {
        if (!/^\/watch\/?$/.test(window.location.pathname)) {
            return { title: null, episode: null, coverUrl: null };
        }

        const label = getEpisodeLabel()?.match(EPISODE_LABEL_REGEX);
        const epParam =
            new URLSearchParams(window.location.search).get("ep")?.trim() ||
            null;
        const episodeNumber = label?.[1]?.trim() || epParam;
        const episode = episodeNumber ? `Episode ${episodeNumber}` : null;

        return {
            title: document.querySelector("h1")?.textContent?.trim() || null,
            episode,
            episodeName:
                label?.[2]?.trim() && label[2].trim() !== episode
                    ? label[2].trim()
                    : null,
            coverUrl:
                getTvdbCoverUrl() ||
                getAnilistCoverUrl() ||
                document
                    .querySelector<HTMLMetaElement>('meta[property="og:image"]')
                    ?.content?.trim() ||
                null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default anidapStrategy;
