import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EPISODE_PATH_REGEX =
    /^\/watch\/[^/]+\/episode-(\d+(?:\.\d+)?)(?:-[^/]+)?\/?$/;
const TITLE_PATTERNS = [
    /^Watch\s+(.+?)\s*\|\s*EP\s+\d+(?:\.\d+)?$/i,
    /^Stream\s*&\s*Watch\s+(.+?)\s+Episode\s+\d+(?:\.\d+)?\s+Online/i,
];

const getTitle = (): string | null => {
    const heading = document.querySelector("h1")?.textContent?.trim();
    if (heading) return heading;

    for (const source of [
        document.title,
        document.querySelector<HTMLMetaElement>('meta[property="og:title"]')
            ?.content,
    ]) {
        if (!source) continue;
        for (const pattern of TITLE_PATTERNS) {
            const match = source.match(pattern);
            if (match?.[1]) return match[1].trim() || null;
        }
    }
    return null;
};

const animeNexusStrategy: AnimeSite = {
    displayName: "Anime Nexus",
    domains: ["anime.nexus", "www.anime.nexus"],
    coverDomains: ["anime.nexus"],
    iframe_src: [],

    getAnimeMetadata: () => {
        const match = window.location.pathname.match(EPISODE_PATH_REGEX);
        if (!match?.[1]) return { title: null, episode: null, coverUrl: null };

        return {
            title: getTitle(),
            episode: `Episode ${match[1]}`,
            coverUrl:
                document
                    .querySelector<HTMLMetaElement>('meta[property="og:image"]')
                    ?.content?.trim() || null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default animeNexusStrategy;
