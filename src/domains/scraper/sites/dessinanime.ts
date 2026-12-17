import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const TV_ROUTE_REGEX = /^\/tv\/[^/]+/;
const TV_EPISODE_PATH_REGEX = /^\/tv\/[^/]+\/(\d+)\/(\d+(?:\.\d+)?)\/?$/;
const MOVIE_ROUTE_REGEX = /^\/movie\/[^/]+\/?$/;
const DOCUMENT_TITLE_REGEX =
    /^(.*?)\s+Saison\s+(\d+)\s+Épisode\s+(\d+(?:\.\d+)?)\s*(?::\s*(.*?))?\s*[–—-]\s*Streaming VF\s*\|\s*DessinAnime$/i;
const PLAYER_TITLE_REGEX = /^Épisode\s+(\d+(?:\.\d+)?)\s*[-–—]\s*(.+)$/i;
const HEADER_REGEX = /^(.*?)\s*·\s*Saison\s+(\d+)$/i;
const TMDB_POSTER_URL_REGEX =
    /^https:\/\/image\.tmdb\.org\/t\/p\/(?:w342|w500)\//;

const normalizeText = (value: string | null | undefined): string | null => {
    const text = value?.replace(/\s+/g, " ").trim();
    return text || null;
};

const normalizeTitleKey = (value: string): string =>
    value.trim().toLocaleLowerCase("fr");

const getSeasonPoster = (season: string | null): string | null => {
    if (!season) return null;

    const scriptText = [...document.querySelectorAll("script")]
        .map((script) => script.textContent ?? "")
        .join("");
    for (const source of [scriptText, document.documentElement.innerHTML]) {
        const normalized = source.replace(/\\"/g, '"');
        const match = normalized.match(
            new RegExp(`"seasonNumber":${season}[^{}]*?"posterPath":"([^"]+)"`),
        );
        if (match?.[1]) return match[1];
    }
    return null;
};

const getDestination = (): {
    title: string | null;
    season: string | null;
    episode: string | null;
    episodeName: string | null;
} => {
    const playerTitle = document.querySelector<HTMLHeadingElement>(
        'h1[data-slot="player-title"]',
    );
    const playerMatch = playerTitle?.textContent
        ?.trim()
        .match(PLAYER_TITLE_REGEX);
    const headerMatch = playerTitle?.previousElementSibling?.textContent
        ?.trim()
        .match(HEADER_REGEX);
    const titleMatch = document.title.match(DOCUMENT_TITLE_REGEX);
    const pathMatch = window.location.pathname.match(TV_EPISODE_PATH_REGEX);

    const title = headerMatch?.[1]?.trim() || titleMatch?.[1]?.trim() || null;
    const season =
        pathMatch?.[1] || titleMatch?.[2] || headerMatch?.[2] || null;
    const episode =
        pathMatch?.[2] || titleMatch?.[3] || playerMatch?.[1] || null;
    const rawEpisodeName =
        playerMatch?.[2]?.trim() || titleMatch?.[4]?.trim() || null;
    const episodeLabel = episode ? `Episode ${episode}` : null;
    const episodeName =
        rawEpisodeName &&
        rawEpisodeName !== episodeLabel &&
        rawEpisodeName !== episode
            ? rawEpisodeName
            : null;

    return { title, season, episode, episodeName };
};

const getMovieTitle = (): string | null => {
    const heading = normalizeText(document.querySelector("h1")?.textContent);
    if (heading) return heading;

    for (const source of [
        document.title,
        document.querySelector<HTMLMetaElement>('meta[property="og:title"]')
            ?.content,
    ]) {
        const title = normalizeText(source?.split(/\s+\|\s+/)[0]);
        if (title) return title;
    }
    return null;
};

const getMovieCover = (title: string): string | null => {
    const images = [...document.querySelectorAll<HTMLImageElement>("img")];
    const titleKey = normalizeTitleKey(title);
    const matchingPoster = images.find((image) => {
        const alt = normalizeText(image.alt);
        return alt ? normalizeTitleKey(alt) === titleKey : false;
    });
    if (matchingPoster)
        return matchingPoster.currentSrc || matchingPoster.src || null;

    const poster = images.find((image) =>
        TMDB_POSTER_URL_REGEX.test(image.currentSrc || image.src),
    );
    return poster?.currentSrc || poster?.src || null;
};

const dessinAnimeStrategy: AnimeSite = {
    displayName: "DessinAnime",
    domains: ["dessinanime.cc", "www.dessinanime.cc"],
    iframe_src: ["abysscdn.com", "uqload.vc", "abyss.to"],

    getAnimeMetadata: () => {
        const pathname = window.location.pathname;

        if (MOVIE_ROUTE_REGEX.test(pathname)) {
            const title = getMovieTitle();
            if (!title) return { title: null, episode: null, coverUrl: null };

            return {
                title,
                episode: "Movie",
                coverUrl: getMovieCover(title),
            };
        }

        if (!TV_ROUTE_REGEX.test(pathname))
            return { title: null, episode: null, coverUrl: null };

        const { title, season, episode, episodeName } = getDestination();
        if (!title || !season || !episode)
            return { title: null, episode: null, coverUrl: null };

        return {
            title,
            episode: `Season ${season} · Episode ${episode}`,
            episodeName,
            coverUrl:
                getSeasonPoster(season) ||
                document
                    .querySelector<HTMLMetaElement>('meta[property="og:image"]')
                    ?.content?.trim() ||
                null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default dessinAnimeStrategy;
