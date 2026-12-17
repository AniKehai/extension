import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

function normalizeEpisode(episode: string): string {
    return episode.replace(/Episode\s+0*(\d+(?:\.\d+)?)/i, "Episode $1");
}

const voiranimeStrategy: AnimeSite = {
    domains: ["voiranime.cx"],
    coverDomains: ["voir-anime.to"],
    iframe_src: ["voembed.net", "mfw09.org", "voe.sx", "streamtape.com"],

    getAnimeMetadata: () => {
        const titleElement = document.querySelector(
            ".c-breadcrumb li:nth-last-child(2) a",
        );

        const select = document.querySelector(
            ".single-chapter-select",
        ) as HTMLSelectElement;
        const episodeElement = select?.options[select.selectedIndex];

        const title =
            titleElement?.textContent?.trim().split("(VF)")[0]?.trim() ?? null;

        return {
            title,
            episode: episodeElement
                ? normalizeEpisode(
                      `Episode ${episodeElement?.textContent?.trim()}`,
                  )
                : null,
            coverUrl: null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default voiranimeStrategy;
