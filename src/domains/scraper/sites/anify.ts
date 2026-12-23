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

const isValidEpisodeName = (
    candidate: string | null | undefined,
    episode: string,
    episodeNumber: string,
): candidate is string => {
    if (!candidate) return false;
    if (candidate === episode || candidate === episodeNumber) return false;
    if (BOUNDARY_TEXT_REGEX.test(candidate)) return false;
    if (/^Episode\s+\d+(?:\.\d+)?$/i.test(candidate)) return false;
    if (candidate.length > 200) return false;
    return true;
};

const getEpisodeNameFromVisibleText = (
    episodeNumber: string,
    episode: string,
): string | null => {
    const header = document.querySelector<HTMLElement>(".episode-header");
    const container = header ?? document.body;
    const lines = (container.textContent ?? "")
        .split(/\n+/)
        .map((line) => normalizeText(line))
        .filter((line): line is string => Boolean(line));
    const inlineLabel = new RegExp(
        `^Episode\\s+${escapeRegExp(episodeNumber)}(?:\\s*[:\\-–—]\\s*|\\s+)(.+)$`,
        "i",
    );
    for (const line of lines) {
        const match = line.match(inlineLabel);
        if (!match) continue;
        const candidate = normalizeText(match[1]);
        if (isValidEpisodeName(candidate, episode, episodeNumber))
            return candidate;
    }
    const label = new RegExp(
        `^Episode\\s+${escapeRegExp(episodeNumber)}\\s*:?$`,
        "i",
    );
    const labelIndex = lines.findIndex((line) => label.test(line));
    if (labelIndex >= 0) {
        const candidate = lines[labelIndex + 1];
        if (isValidEpisodeName(candidate, episode, episodeNumber)) {
            return candidate;
        }
    }

    const titleMatch = document.title.match(
        new RegExp(
            `Episode\\s+${escapeRegExp(episodeNumber)}\\s*[-–—:]\\s*(.+?)(?:\\s*[-–—]\\s*Anify)?$`,
            "i",
        ),
    );
    const titleCandidate = normalizeText(
        titleMatch?.[1]?.replace(/\s*[-–—|]\s*Anify\s*$/i, ""),
    );
    return isValidEpisodeName(titleCandidate, episode, episodeNumber)
        ? titleCandidate
        : null;
};

const anifyStrategy: AnimeSite = {
    displayName: "Anify",
    domains: ["anify.to", "www.anify.to"],
    iframe_src: [
        "filemoon.to",
        "filemoon.link",
        "bxpway.org",
        "strmup.to",
        "streamtape.com",
        "streamtape.net",
        "streamtape.to",
        "streamtape.cc",
        "streamtape.io",
        "streamtape.co",
        "streamtape.xyz",
        "streamtape.site",
        "streamta.pe",
        "streamtap.com",
        "streamcrypt.net",
        "listeamed.net",
    ],
    directVideo: true,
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
