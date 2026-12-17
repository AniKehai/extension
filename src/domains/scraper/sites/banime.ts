import { getStandardVideoStats, parseTimeText } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const banimeStrategy: AnimeSite = {
    domains: ["banime.top"],
    iframe_src: [],

    getAnimeMetadata: () => {
        const heading = document.querySelector(".ah-watch-heading-copy");
        const about = document.querySelector(
            'section[aria-label="About this series"]',
        );
        const title =
            heading?.querySelector("h1")?.textContent?.trim() ||
            about?.querySelector("h2")?.textContent?.trim();
        const label = heading?.querySelector("p")?.textContent;
        const number = label?.match(
            /\bEp(?:isode)?\.?\s*(\d+(?:\.\d+)?)/i,
        )?.[1];

        // The source picker also marks its selected button as current.
        const row = document
            .querySelector(
                '.ah-watch-episodes button[aria-current="true"] span.truncate.text-sm.font-semibold',
            )
            ?.textContent?.trim()
            ?.match(/^(\d+(?:\.\d+)?)\s*·\s*(.+)$/);
        const episodeNumber = number ?? row?.[1];
        const episode = episodeNumber ? `Episode ${episodeNumber}` : null;
        // During navigation the sidebar may still describe the previous episode.
        const name = row?.[1] === episodeNumber ? row?.[2]?.trim() : null;
        return {
            title: title || null,
            episode,
            episodeName:
                name && name !== episode && name !== episodeNumber
                    ? name
                    : null,
            coverUrl: about?.querySelector("img")?.src || null,
        };
    },

    getProgressStats: () => {
        // Prefer the media clock over sliders, which may represent volume.
        const video = getStandardVideoStats();
        if (video.durationMs > 0) return video;
        const player = document.querySelector(".video-shell");
        const clock = player?.querySelector(
            ".font-mono.tabular-nums",
        )?.textContent;
        const times = clock?.match(/([\d:]+)\s*\/\s*([\d:]+)/);
        if (!times) return video;
        const currentMs = parseTimeText(times[1]);
        const durationMs = parseTimeText(times[2]);
        if (!durationMs || currentMs > durationMs) return video;
        const paused = player?.querySelector('button[aria-label="Play"]');
        const playing = player?.querySelector('button[aria-label="Pause"]');
        return {
            currentMs,
            durationMs,
            isPaused: paused ? true : playing ? false : video.isPaused,
        };
    },
};

export default banimeStrategy;
