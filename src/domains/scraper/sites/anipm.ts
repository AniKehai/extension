import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EPISODE_PATH_REGEX =
    /^\/(?:anime|ani)\/[^/]+\/episode-(\d+(?:\.\d+)?)\/?$/;
const ANIME_PATH_REGEX = /^\/(?:anime|ani)\/[^/]+\/?$/;

const getEpisodeNumber = (): string | null => {
    const label =
        document.querySelector(".ytw-title__n")?.textContent?.trim() ||
        document.querySelector(".ytw-title")?.textContent?.trim();
    const match = label?.match(/^(\d+(?:\.\d+)?)/);
    return match?.[1] ?? null;
};

const getEpisodeName = (): string | null => {
    const heading = document.querySelector(".ytw-title");
    if (!heading) return null;
    const clone = heading.cloneNode(true);
    if (clone instanceof Element)
        clone.querySelector(".ytw-title__n")?.remove();
    return clone.textContent?.trim() || null;
};

const anipmStrategy: AnimeSite = {
    displayName: "ani.pm",
    domains: ["anipm.pk", "lite.anipm.pk", "ani.nz", "ani.vg", "ani.pm"],
    coverDomains: ["anipm.pk", "ani.nz", "ani.vg", "ani.pm"],
    iframe_src: ["embed.settlar.io", "beta.cno.to"],

    getAnimeMetadata: () => {
        const pathMatch = window.location.pathname.match(EPISODE_PATH_REGEX);
        const epParam =
            new URLSearchParams(window.location.search).get("ep")?.trim() ||
            null;
        const isQueryWatchPage =
            ANIME_PATH_REGEX.test(window.location.pathname) && Boolean(epParam);
        if (!pathMatch?.[1] && !isQueryWatchPage)
            return { title: null, episode: null, coverUrl: null };

        const episodeNumber =
            pathMatch?.[1] ||
            getEpisodeNumber() ||
            (epParam && /^\d+(?:\.\d+)?$/.test(epParam) ? epParam : null);
        if (!episodeNumber)
            return { title: null, episode: null, coverUrl: null };

        const title =
            document.querySelector(".ytw-ab__name-link")?.textContent?.trim() ||
            document.querySelector(".ytw-ab__name")?.textContent?.trim() ||
            null;
        const episode = `Episode ${episodeNumber}`;
        const episodeName = getEpisodeName();
        const coverUrl =
            document.querySelector<HTMLImageElement>(".ytw-sheet__art img")
                ?.src ||
            document
                .querySelector<HTMLMetaElement>('meta[property="og:image"]')
                ?.content?.trim() ||
            null;

        return {
            title,
            episode,
            episodeName:
                episodeName && episodeName !== episode ? episodeName : null,
            coverUrl,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default anipmStrategy;
