import type { AnimeSite } from "@/lib/types";
import { getStandardVideoStats } from "@/scraper/parser";

const EPISODE_TITLE_REGEX = /^(.*)\s+Episode\s+(\d+(?:\.\d+)?)(?:\b.*)?$/i;
const URL_EPISODE_REGEX = /-episode-(\d+(?:\.\d+)?)(?:-|$)/i;

const normalizeText = (value: string | null | undefined): string | null => {
    const text = value?.replace(/\s+/g, " ").trim();
    return text || null;
};

const resolveUrl = (value: string | null | undefined): string | null => {
    const url = value?.trim();
    if (!url) return null;
    try {
        return new URL(url, window.location.href).href;
    } catch {
        return null;
    }
};

interface EpisodeInfo {
    title: string | null;
    episodeNumber: string | null;
}

const getEpisodeInfo = (): EpisodeInfo => {
    const heading = normalizeText(
        document.querySelector<HTMLHeadingElement>("h1.entry-title, h1")
            ?.textContent,
    );
    const pageTitle = normalizeText(
        document.title.replace(/\s*-\s*AnimeXin\s*$/i, ""),
    );
    for (const candidate of [heading, pageTitle]) {
        if (!candidate) continue;
        const match = candidate.match(EPISODE_TITLE_REGEX);
        if (match?.[1] && match[2]) {
            return {
                title: normalizeText(match[1]),
                episodeNumber: match[2],
            };
        }
    }

    const urlMatch = window.location.pathname.match(URL_EPISODE_REGEX);
    return {
        title: null,
        episodeNumber: urlMatch?.[1] ?? null,
    };
};

const getCoverUrl = (): string | null =>
    resolveUrl(
        document
            .querySelector<HTMLMetaElement>('meta[property="og:image"]')
            ?.getAttribute("content"),
    ) ||
    resolveUrl(
        document.querySelector<HTMLImageElement>(
            "article img.wp-post-image, article img",
        )?.src,
    );

const animexinStrategy: AnimeSite = {
    displayName: "AnimeXin",
    domains: ["animexin.dev"],
    iframe_src: [
        "geo.dailymotion.com",
        "dailymotion.com",
        "www.dailymotion.com",
        "odysee.com",
        "ok.ru",
        "play.d.tube",
        "mega.nz",
        "rumble.com",
        "playmogo.com",
        "doodstream.com",
    ],
    coverDomains: ["animexin.dev"],

    getAnimeMetadata: () => {
        const { title, episodeNumber } = getEpisodeInfo();
        if (!title || !episodeNumber)
            return { title: null, episode: null, coverUrl: null };

        return {
            title,
            episode: `Episode ${episodeNumber}`,
            episodeName: null,
            coverUrl: getCoverUrl(),
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default animexinStrategy;
