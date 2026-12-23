import { getStandardVideoStats } from "@/domains/scraper/parser";
import { logger } from "@/shared/logger";
import type { AnimeSite } from "@/shared/types";

interface EpisodeTitles {
    slug: string;
    titles: Map<number, string>;
    nextRequest: number;
    pending: boolean;
}

let cachedTitles: EpisodeTitles | null = null;

function cleanEpisodeTitle(value: string): string {
    return value
        .replace(/\s+—\s+(?:Now playing|Not watched yet|Watched)\b.*$/i, "")
        .replace(/\s+·\s+(?:Sub|Dub)(?:\s+available)?\b.*$/i, "")
        .trim();
}

function getEpisodeTitle(slug: string, episode: number): string | null {
    const episodeLink = Array.from(
        document.querySelectorAll<HTMLAnchorElement>("#at-eppanel a[data-ep]"),
    ).find((link) => Number(link.dataset.ep) === episode);
    const tip = episodeLink?.getAttribute("data-tip") ?? "";
    const tipTitle =
        cleanEpisodeTitle(
            tip.match(/^Ep\s+\d+(?:\.\d+)?\s+·\s+(.+)$/i)?.[1] ?? "",
        ) || null;
    const visibleTitle =
        cleanEpisodeTitle(
            episodeLink?.querySelector(".et")?.textContent?.trim() ?? "",
        ) || null;
    if (tipTitle || visibleTitle) return tipTitle || visibleTitle || null;

    if (!cachedTitles || cachedTitles.slug !== slug) {
        cachedTitles = {
            slug,
            titles: new Map(),
            nextRequest: 0,
            pending: false,
        };
    }

    const cache = cachedTitles;
    if (!cache.pending && Date.now() >= cache.nextRequest) {
        cache.pending = true;
        const url = new URL("/data/anime", window.location.origin);
        url.searchParams.set("slug", slug);
        void fetch(url, { signal: AbortSignal.timeout(8000) })
            .then(async (response) => {
                if (!response.ok)
                    throw new Error(
                        `Episode lookup returned ${response.status}`,
                    );
                const data: unknown = await response.json();
                if (
                    !data ||
                    typeof data !== "object" ||
                    !("anime" in data) ||
                    !Array.isArray(data.anime)
                )
                    throw new Error("Invalid episode lookup response");
                const show = data.anime.find(
                    (item) =>
                        item &&
                        typeof item === "object" &&
                        item.slug === slug &&
                        Array.isArray(item.chapters),
                );
                if (!show) throw new Error("Episode list not found");
                const titles = new Map<number, string>();
                const parser = new DOMParser();
                for (const chapter of show.chapters) {
                    if (
                        !chapter ||
                        typeof chapter !== "object" ||
                        typeof chapter.title !== "string" ||
                        !/^\d+(?:\.\d+)?$/.test(String(chapter.chapter_number))
                    )
                        continue;
                    const number = Number(chapter.chapter_number);
                    const text = chapter.title.trim();
                    // Decode named entities without interpreting API text as tags.
                    const title = text.includes("&")
                        ? parser
                              .parseFromString(
                                  `<body>${text.replaceAll("<", "&lt;")}`,
                                  "text/html",
                              )
                              .body.textContent.trim()
                        : text;
                    if (title && !/^Episode\s+\d+(?:\.\d+)?$/i.test(title))
                        titles.set(number, title);
                }
                cache.titles = titles;
                cache.nextRequest = Date.now() + 10 * 60_000;
            })
            .catch((error: unknown) => {
                cache.nextRequest = Date.now() + 30_000;
                logger.warn("[kotoplay] Episode title lookup failed", error);
            })
            .finally(() => {
                cache.pending = false;
            });
    }
    return cache.titles.get(episode) ?? null;
}

const kotoplayStrategy: AnimeSite = {
    displayName: "Aniyan",
    domains: ["aniyan.to", "kotoplay.to", "kotoplay.tv"],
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

        const seriesInfo = document.querySelector<HTMLElement>(
            ".watch-information[data-series-slug]",
        );
        if (seriesInfo && seriesInfo.dataset.seriesSlug !== match[1]) {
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
            episodeName:
                match[1] && match[2]
                    ? getEpisodeTitle(match[1], Number(match[2]))
                    : null,
            coverUrl:
                document.querySelector<HTMLImageElement>(
                    "#series-poster, img.d-poster",
                )?.src ?? null,
        };
    },

    getProgressStats: getStandardVideoStats,
};

export default kotoplayStrategy;
