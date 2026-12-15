import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const kotoplayStrategy: AnimeSite = {
    displayName: "KotoPlay",
    domains: ["kotoplay.to", "www.kotoplay.to"],
    iframe_src: ["vidwish.live", "vidtube.site", "megaplay.buzz"],

    getAnimeMetadata: () => {
        const match = window.location.pathname.match(
            /^\/watch\/([^/]+)\/(\d+(?:\.\d+)?)\/?$/,
        );
        if (!match) return { title: null, episode: null, coverUrl: null };

        const seriesLink =
            document.querySelector<HTMLAnchorElement>("#series-page-link");
        if (
            seriesLink &&
            !seriesLink.pathname.split("/").includes(match[1] ?? "")
        ) {
            return { title: null, episode: null, coverUrl: null };
        }

        return {
            title: document.querySelector("#series-title")?.textContent?.trim(),
            episode: `Episode ${match[2]}`,
            coverUrl:
                document.querySelector<HTMLImageElement>("#series-poster")
                    ?.src ?? null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default kotoplayStrategy;
