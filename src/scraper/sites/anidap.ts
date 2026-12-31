import type { AnimeSite } from "@/lib/types";
import { getStandardVideoStats, normalizeText } from "@/scraper/parser";

const EPISODE_LABEL_REGEX = /^Episode\s+([^\s:·]+)(?:\s*[:·]\s*(.*))?$/i;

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

const getAniListCoverUrl = (): string | null =>
    document
        .querySelector<HTMLImageElement>(
            'img[src*="anilistcdn/media/anime/cover/"]',
        )
        ?.src?.trim() || null;

function getEpisodeLabel() {
    const current = normalizeText(
        document.querySelector("h1 + p")?.textContent,
    )?.match(EPISODE_LABEL_REGEX);
    if (current) return current;

    for (const element of document.querySelectorAll("p")) {
        if (element.textContent?.trim() === "You are Watching") {
            return normalizeText(
                element.nextElementSibling?.textContent,
            )?.match(EPISODE_LABEL_REGEX);
        }
    }
    return null;
}

function getListTitle(episode: string, id: string | null) {
    for (const link of document.querySelectorAll<HTMLAnchorElement>(
        ".preview-episodes a[href]",
    )) {
        const target = new URLSearchParams(link.search);
        if (target.get("ep") === episode && target.get("id") === id)
            return normalizeText(
                link.querySelector(".episode-copy > :first-child")?.textContent,
            );
    }
    return null;
}

const anidapStrategy: AnimeSite = {
    displayName: "Anidap",
    domains: ["anidap.lol"],
    iframe_src: ["aniembed.se"],

    getAnimeMetadata: () => {
        if (!/^\/watch\/?$/.test(window.location.pathname)) {
            return { title: null, episode: null, coverUrl: null };
        }

        const label = getEpisodeLabel();
        const params = new URLSearchParams(window.location.search);
        const episodeNumber = params.get("ep")?.trim() || label?.[1];
        const episode = episodeNumber ? `Episode ${episodeNumber}` : null;

        const name =
            (label?.[1] === episodeNumber && label?.[2]) ||
            (episodeNumber
                ? getListTitle(episodeNumber, params.get("id"))
                : null);

        return {
            title: document.querySelector("h1")?.textContent?.trim() || null,
            episode,
            episodeName: name && name !== episode ? name : null,
            coverUrl:
                getTvdbCoverUrl() ||
                getAniListCoverUrl() ||
                document
                    .querySelector<HTMLMetaElement>('meta[property="og:image"]')
                    ?.content?.trim() ||
                null,
        };
    },

    getProgressStats: getStandardVideoStats,
};

export default anidapStrategy;
