import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EPISODE_PATH_REGEX =
    /^\/(?:anime|ani)\/[^/]+\/episode-(\d+(?:\.\d+)?)\/?$/;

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
    iframe_src: ["embed.settlar.io", "beta.cno.to"],

    getAnimeMetadata: () => {
        const match = window.location.pathname.match(EPISODE_PATH_REGEX);
        if (!match?.[1]) return { title: null, episode: null, coverUrl: null };

        const title =
            document.querySelector(".ytw-ab__name-link")?.textContent?.trim() ||
            document.querySelector(".ytw-ab__name")?.textContent?.trim() ||
            null;
        const episode = `Episode ${match[1]}`;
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
