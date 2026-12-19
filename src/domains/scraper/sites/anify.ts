import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EPISODE_PATH_REGEX = /^\/watch\/[^/]+\/[^/]+\/([^/]+)\/?$/;

const BOUNDARY_TEXT_REGEX =
    /^(?:Stream|FileMoon|Streamtape|SUB|DUB|Select Video Server|Servers?|Report|Share|Anify)$/i;

const normalizeText = (value: string | null | undefined): string | null => {
    const text = value?.replace(/\s+/g, " ").trim();
    return text || null;
};

const escapeRegExp = (value: string): string =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const resolveUrl = (value: string | null | undefined): string | null => {
    const url = value?.trim();
    if (!url) return null;
    try {
        return new URL(url, window.location.href).href;
    } catch {
        return null;
    }
};

const getSeriesTitleFromDocument = (episodeNumber: string): string | null => {
    const raw = normalizeText(document.title);
    if (!raw) return null;
    let title = raw
        .replace(/\s*[-–—]\s*Anify\s*$/i, "")
        .replace(/^Watch\s+/i, "")
        .trim();
    title = title
        .replace(
            new RegExp(
                `\\s*Episode\\s+${escapeRegExp(episodeNumber)}\\b.*$`,
                "i",
            ),
            "",
        )
        .trim();
    return title && title !== "Anify" ? title : null;
};

const getEpisodeNameFromVisibleText = (
    episodeNumber: string,
    episode: string,
): string | null => {
    const header = document.querySelector<HTMLElement>(".episode-header");
    const container = header ?? document.body;
    const lines = (container.innerText ?? "")
        .split(/\n+/)
        .map((line) => normalizeText(line))
        .filter((line): line is string => Boolean(line));
    const label = new RegExp(
        `^Episode\\s+${escapeRegExp(episodeNumber)}\\s*:?$`,
        "i",
    );
    const labelIndex = lines.findIndex((line) => label.test(line));
    if (labelIndex >= 0) {
        const candidate = lines[labelIndex + 1];
        if (
            candidate &&
            candidate !== episode &&
            candidate !== episodeNumber &&
            !BOUNDARY_TEXT_REGEX.test(candidate) &&
            !/^Episode\s+\d+(?:\.\d+)?$/i.test(candidate) &&
            candidate.length <= 200
        ) {
            return candidate;
        }
    }

    const titleMatch = document.title.match(
        new RegExp(
            `Episode\\s+${escapeRegExp(episodeNumber)}\\s*[-–—:]\\s*(.+?)(?:\\s*[-–—]\\s*Anify)?$`,
            "i",
        ),
    );
    return normalizeText(titleMatch?.[1]);
};

const anifyStrategy: AnimeSite = {
    displayName: "Anify",
    domains: ["anify.to", "www.anify.to"],
    iframe_src: ["filemoon.to", "bxpway.org", "streamtape.com"],
    coverDomains: ["anify.to", "www.anify.to"],

    getAnimeMetadata: () => {
        const match = window.location.pathname.match(EPISODE_PATH_REGEX);
        if (!match?.[1]) return { title: null, episode: null, coverUrl: null };

        const episodeNumber = decodeURIComponent(match[1]);
        const episode = `Episode ${episodeNumber}`;
        const title =
            normalizeText(
                document.querySelector(".episode-header .dynamic-name")
                    ?.textContent,
            ) ||
            normalizeText(
                document.querySelector(".dynamic-name")?.textContent,
            ) ||
            getSeriesTitleFromDocument(episodeNumber);
        const episodeName = getEpisodeNameFromVisibleText(
            episodeNumber,
            episode,
        );

        const image =
            document.querySelector<HTMLImageElement>(".main-poster") ||
            document.querySelector<HTMLImageElement>(
                ".animeinfo-backdrop img, .episode-header img",
            );
        const coverUrl =
            resolveUrl(
                document
                    .querySelector<HTMLMetaElement>('meta[property="og:image"]')
                    ?.getAttribute("content"),
            ) ||
            resolveUrl(image?.getAttribute("data-src")) ||
            resolveUrl(image?.src) ||
            null;

        return {
            title: title || null,
            episode,
            episodeName:
                episodeName && episodeName !== episode ? episodeName : null,
            coverUrl,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default anifyStrategy;
