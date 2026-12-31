import type { AnimeSite } from "@/lib/types";
import { getStandardVideoStats } from "@/scraper/parser";

const animeggStrategy: AnimeSite = {
    domains: ["animegg.org", "www.animegg.org"],
    iframe_src: [],

    getAnimeMetadata: () => {
        const title =
            document
                .querySelector('.titleep h1 a[href^="/series/"]')
                ?.textContent?.trim() || null;
        const episode =
            document.querySelector(".titleep .e4tit")?.textContent?.trim() ||
            null;

        return {
            title,
            episode,
            episodeName: null,
            coverUrl: null,
        };
    },

    getProgressStats: () => {
        if (
            window.frameElement?.matches(".tab-content .tab-pane iframe.video")
        ) {
            return { currentMs: 0, durationMs: 0, isPaused: null };
        }

        const player = document.querySelector<HTMLIFrameElement>(
            ".tab-content .tab-pane.active iframe.video",
        );
        return getStandardVideoStats(player?.contentDocument ?? document);
    },
};

export default animeggStrategy;
