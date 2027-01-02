import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EPISODE_PATH_REGEX = /^\/bangumi\/[^/]+\/p-(.+)-(sub|dub|raw)\/?$/;

const normalizeText = (value: string | null | undefined): string | null => {
    const text = value?.replace(/\s+/g, " ").trim();
    return text || null;
};

const getSeriesTitleFromDocument = (
    value: string | null | undefined,
): string | null => {
    let title = normalizeText(value);
    if (!title) return null;
    title = title.replace(/^[▶📺]\s*/u, "").trim();
    title = title.replace(/\s*[-–—]\s*All Manga$/i, "").trim();
    title = title
        .replace(
            /\s*#\d+(?:\.\d+)?\s+(?:English\s+)?(?:Subbed|Dubbed|Raw)?.*$/i,
            "",
        )
        .trim();
    return title || null;
};

const allmangaStrategy: AnimeSite = {
    displayName: "AllManga",
    domains: ["allmanga.to", "www.allmanga.to"],
    iframe_src: ["allanime.day"],
    coverDomains: ["wp.youtube-anime.com"],

    getAnimeMetadata: () => {
        const match = window.location.pathname.match(EPISODE_PATH_REGEX);
        if (!match?.[1]) return { title: null, episode: null, coverUrl: null };

        const episodeString = decodeURIComponent(match[1]);
        const breadcrumb = document.querySelector(
            'nav[aria-label="breadcrumb"] li:nth-child(2)',
        );
        const title =
            normalizeText(
                breadcrumb?.querySelector("span")?.textContent ??
                    breadcrumb?.textContent,
            ) ||
            getSeriesTitleFromDocument(document.title) ||
            getSeriesTitleFromDocument(
                document
                    .querySelector<HTMLMetaElement>('meta[property="og:title"]')
                    ?.getAttribute("content"),
            ) ||
            null;

        const episode = `Episode ${episodeString}`;
        const notes =
            document.querySelector("div.h4 .btn-unstyled") ??
            document.querySelector("div.h4.btn-unstyled");
        const rawEpisodeName = normalizeText(notes?.textContent);
        const episodeName =
            rawEpisodeName &&
            rawEpisodeName !== episode &&
            rawEpisodeName !== episodeString
                ? rawEpisodeName
                : null;
        const coverUrl =
            document
                .querySelector<HTMLMetaElement>('meta[property="og:image"]')
                ?.getAttribute("content")
                ?.trim() ||
            document.querySelector<HTMLImageElement>("img.bg-banner")?.src ||
            document.querySelector<HTMLImageElement>("img.mr")?.src ||
            null;

        return {
            title,
            episode,
            episodeName,
            coverUrl,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default allmangaStrategy;
