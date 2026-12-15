import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const kotoplayStrategy: AnimeSite = {
    displayName: "KotoPlay",
    domains: [
        "kotoplay.to",
        "www.kotoplay.to",
        "kotoplay.tv",
        "www.kotoplay.tv",
    ],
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

        const watchHeading = document.querySelector<HTMLElement>(
            ".at-whead[data-slug]",
        );
        if (watchHeading && watchHeading.dataset.slug !== match[1]) {
            return { title: null, episode: null, coverUrl: null };
        }

        const heading = document.querySelector("h1.at-wtitle")?.cloneNode(true);
        if (heading instanceof Element) heading.querySelector(".ep")?.remove();
        const title =
            document.querySelector("#series-title")?.textContent?.trim() ||
            heading?.textContent?.trim();

        return {
            title,
            episode: `Episode ${match[2]}`,
            coverUrl:
                document.querySelector<HTMLImageElement>(
                    "#series-poster, img.d-poster",
                )?.src ?? null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default kotoplayStrategy;
