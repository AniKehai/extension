import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const WATCH_PATH_REGEX = /^\/watch\/[^/]+\/[^/]+\/episode\/([^/]+)\/?$/;

const normalizeText = (value: string | null | undefined): string | null => {
    const text = value?.replace(/\s+/g, " ").trim();
    return text || null;
};

const getVisibleText = (element: Element | null): string | null => {
    if (!element) return null;
    const clone = element.cloneNode(true) as HTMLElement;
    for (const hidden of clone.querySelectorAll(".sr-only")) {
        hidden.remove();
    }
    return normalizeText(clone.textContent);
};

const justanimeStrategy: AnimeSite = {
    displayName: "JustAnime",
    domains: ["justanime.to", "www.justanime.to"],
    iframe_src: [],
    coverDomains: ["justanime.to", "www.justanime.to"],

    getAnimeMetadata: () => {
        const match = window.location.pathname.match(WATCH_PATH_REGEX);
        if (!match?.[1]) return { title: null, episode: null, coverUrl: null };

        let pathEpisode: string;
        try {
            pathEpisode = decodeURIComponent(match[1]);
        } catch {
            return { title: null, episode: null, coverUrl: null };
        }
        const heading = document.querySelector("h1");
        const cardImage =
            document.querySelector<HTMLImageElement>('img[alt$=" cover"]') ||
            heading?.closest(".flex")?.querySelector<HTMLImageElement>("img") ||
            null;

        let title = getVisibleText(heading);
        if (title) {
            const suffix = ` Episode ${pathEpisode}`;
            if (title.toLowerCase().endsWith(suffix.toLowerCase()))
                title = title.slice(0, -suffix.length).trim();
            title =
                title.replace(/\s+Episode\s+\d+(?:\.\d+)?$/i, "").trim() ||
                null;
        }
        if (!title) {
            title = normalizeText(
                cardImage?.getAttribute("alt")?.replace(/\s+cover$/i, ""),
            );
        }

        const servers = document.querySelector('section[aria-label="Servers"]');
        const episodeLabel = normalizeText(
            servers?.querySelector("h2")?.textContent,
        );
        const episode =
            episodeLabel || (pathEpisode ? `Episode ${pathEpisode}` : null);
        const subtitle = servers?.querySelector("h2 + p");
        const activeLabel = document
            .querySelector('a[aria-current="page"][aria-label]')
            ?.getAttribute("aria-label");
        const activeName = activeLabel?.match(
            /^Episode\s+\d+(?:\.\d+)?:\s*(.+)$/i,
        )?.[1];
        const rawEpisodeName =
            normalizeText(subtitle?.textContent) ||
            normalizeText(subtitle?.getAttribute("title")) ||
            normalizeText(activeName);
        const episodeName =
            rawEpisodeName &&
            rawEpisodeName !== episode &&
            rawEpisodeName !== pathEpisode
                ? rawEpisodeName
                : null;
        const coverUrl =
            cardImage?.src ||
            document
                .querySelector<HTMLMetaElement>('meta[property="og:image"]')
                ?.getAttribute("content")
                ?.trim() ||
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

export default justanimeStrategy;
