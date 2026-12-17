import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const COVER_SELECTOR =
    'img[src*="anilistcdn/media/anime/cover"][alt]:not([alt=""])';
const EPISODE_LABEL_REGEX = /^Episode\s+(\S+)$/i;
const EPISODE_NUMBER_REGEX = /^\d+(\.\d+)?$/;

const getEpisodeInfo = (): { episode: string; name: string | null } | null => {
    const selected = document.querySelector(
        '[data-episode-number][data-selected="true"], [data-episode-number][aria-current="true"]',
    );
    const number = selected?.getAttribute("data-episode-number");
    if (selected && number && EPISODE_NUMBER_REGEX.test(number)) {
        const label =
            selected.getAttribute("aria-label") ||
            selected.getAttribute("title");
        return {
            episode: `Episode ${number}`,
            name:
                label
                    ?.replace(/^EP(?:isode)?\s+\d+(?:\.\d+)?\s*:\s*/i, "")
                    .trim() || null,
        };
    }

    for (const h1 of document.querySelectorAll("h1")) {
        const match = h1.nextElementSibling?.textContent
            ?.trim()
            .match(EPISODE_LABEL_REGEX);
        if (match) {
            return {
                episode: `Episode ${match[1]}`,
                name: h1.textContent?.trim() || null,
            };
        }
    }
    return null;
};

function getV2Episode() {
    const heading = document
        .querySelector(".watch-now-row h1")
        ?.textContent?.trim();

    const parts = heading?.match(/^(\d+(?:\.\d+)?)\s*·\s*([\s\S]*)$/);
    const active = document.querySelector<HTMLAnchorElement>(
        '.episode-card[data-ep-active], .episode-card[aria-current="true"]',
    );
    const legacyEpisode =
        document.querySelector(".watch-title-meta span") ??
        document.querySelector(".watch-now-row p span:first-child");
    const number =
        parts?.[1] ??
        active
            ?.getAttribute("href")
            ?.match(/[?&]ep=(\d+(?:\.\d+)?)(?:&|$)/)?.[1];
    const episode = number
        ? `Episode ${number}`
        : legacyEpisode?.textContent?.trim();
    const episodeName =
        parts?.[2]?.trim() ||
        active?.querySelector(".episode-title")?.textContent?.trim() ||
        (parts ? null : heading);
    return { episode, name: episodeName };
}

const miruroStrategy: AnimeSite = {
    domains: ["www.miruro.cx", "miruro.to", "www.miruro.to", "miruro.cx"],
    iframe_src: ["strm.cx", "megaplay.buzz"],

    getAnimeMetadata: () => {
        if (!window.location.pathname.startsWith("/watch/")) {
            return { title: null, episode: null, coverUrl: null };
        }

        const cover =
            document.querySelector<HTMLImageElement>(
                ".watch-show-cover img, .watch-description img[data-cover-target]",
            ) ?? document.querySelector<HTMLImageElement>(COVER_SELECTOR);
        const title =
            document.querySelector(".watch-anime-title")?.textContent?.trim() ||
            cover?.alt.trim() ||
            null;
        const info = getEpisodeInfo() ?? getV2Episode();
        const epParam = new URLSearchParams(window.location.search).get("ep");
        const episode =
            info.episode ||
            (epParam && EPISODE_NUMBER_REGEX.test(epParam)
                ? `Episode ${epParam}`
                : null);
        return {
            title,
            episode,
            episodeName:
                info.name && info.name !== title && info.name !== episode
                    ? info.name
                    : null,
            coverUrl: cover?.src || null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default miruroStrategy;
