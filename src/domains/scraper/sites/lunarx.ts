import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EPISODE_PATH_REGEX = /^\/anime\/(\d+)\/(\d+)\/(\d+(?:\.\d+)?)\/?$/;
const ANILIST_COVER_REGEX =
    /\/anime\/anilist\/cover\/(?:medium|large)\/([^/?#]+)$/;
const API_BASE_URL = "https://api.lunarx.cz";
const API_TITLE_CACHE = new Map<string, string | null>();
const API_TITLE_IN_FLIGHT = new Set<string>();
const API_SEASON_ID_CACHE = new Map<string, number | null>();
const API_SEASON_ID_IN_FLIGHT = new Set<string>();

interface LunarxEpisodeInfo {
    number?: number;
    episode?: number;
    title?: string;
    episode_title?: string;
    titles?: Record<string, string | undefined>;
}

interface LunarxSeasonInfo {
    anilistId?: number | null;
    title?: string;
    titleEnglish?: string;
}

interface LunarxAnimeInfo {
    episodes?: LunarxEpisodeInfo[];
    seasons?: LunarxSeasonInfo[];
}

const normalizeText = (value: string | null | undefined): string | null => {
    const text = value?.replace(/\s+/g, " ").trim();
    return text || null;
};

const isGenericEpisodeTitle = (title: string): boolean =>
    /^Episode\s+\d+(?:\.\d+)?$/i.test(title);

const hasSeasonTitle = (
    season: LunarxSeasonInfo,
    seasonNumber: number,
): boolean => {
    const title = `${season.title ?? ""} ${season.titleEnglish ?? ""}`;
    return (
        new RegExp(`\\b${seasonNumber}(?:st|nd|rd|th)\\s+Season\\b`, "i").test(
            title,
        ) || new RegExp(`\\bSeason\\s+${seasonNumber}\\b`, "i").test(title)
    );
};

const fetchLunarxInfo = async (
    anilistId: number,
): Promise<LunarxAnimeInfo | null> => {
    const response = await fetch(
        `${API_BASE_URL}/api/anidb/info?anilistId=${anilistId}`,
        { cache: "no-store" },
    );
    if (!response.ok) return null;
    return (await response.json()) as LunarxAnimeInfo;
};

const resolveApiEpisodeTitle = async (
    anilistId: number,
    seasonNumber: number,
    episodeNumber: number,
): Promise<string | null> => {
    const info = await fetchLunarxInfo(anilistId);
    if (!info) return null;

    let target = info;
    if (seasonNumber > 1) {
        const season = info.seasons?.find(
            (entry) => entry.anilistId && hasSeasonTitle(entry, seasonNumber),
        );
        if (!season?.anilistId) return null;
        if (season.anilistId !== anilistId) {
            const seasonInfo = await fetchLunarxInfo(season.anilistId);
            if (!seasonInfo) return null;
            target = seasonInfo;
        }
    }

    const episode = target.episodes?.find(
        (entry) => Number(entry.number ?? entry.episode) === episodeNumber,
    );
    const title =
        normalizeText(episode?.titles?.en) ??
        normalizeText(episode?.title) ??
        normalizeText(episode?.episode_title);
    return title && !isGenericEpisodeTitle(title) ? title : null;
};

const requestApiEpisodeTitle = (
    anilistId: number,
    seasonNumber: number,
    episodeNumber: number,
): string | null => {
    const key = `${anilistId}:${seasonNumber}:${episodeNumber}`;
    if (API_TITLE_CACHE.has(key)) return API_TITLE_CACHE.get(key) ?? null;

    if (!API_TITLE_IN_FLIGHT.has(key)) {
        API_TITLE_IN_FLIGHT.add(key);
        void resolveApiEpisodeTitle(anilistId, seasonNumber, episodeNumber)
            .then((title) => API_TITLE_CACHE.set(key, title))
            .catch(() => API_TITLE_CACHE.set(key, null))
            .finally(() => API_TITLE_IN_FLIGHT.delete(key));
    }
    return null;
};

const resolveApiSeasonAnilistId = async (
    anilistId: number,
    seasonNumber: number,
): Promise<number | null> => {
    const info = await fetchLunarxInfo(anilistId);
    if (!info) return null;
    const season = info.seasons?.find(
        (entry) => entry.anilistId && hasSeasonTitle(entry, seasonNumber),
    );
    return season?.anilistId ?? null;
};

const requestApiSeasonAnilistId = (
    anilistId: number,
    seasonNumber: number,
): number | null => {
    if (
        !Number.isSafeInteger(anilistId) ||
        anilistId <= 0 ||
        !Number.isSafeInteger(seasonNumber) ||
        seasonNumber <= 0
    )
        return null;
    if (seasonNumber === 1) return anilistId;

    const key = `${anilistId}:${seasonNumber}`;
    if (API_SEASON_ID_CACHE.has(key))
        return API_SEASON_ID_CACHE.get(key) ?? null;

    if (!API_SEASON_ID_IN_FLIGHT.has(key)) {
        API_SEASON_ID_IN_FLIGHT.add(key);
        void resolveApiSeasonAnilistId(anilistId, seasonNumber)
            .then((seasonAnilistId) =>
                API_SEASON_ID_CACHE.set(key, seasonAnilistId),
            )
            .catch(() => API_SEASON_ID_CACHE.set(key, null))
            .finally(() => API_SEASON_ID_IN_FLIGHT.delete(key));
    }
    return null;
};

const getSiteCoverUrl = (anilistId: number): string | null => {
    // Next.js can keep the previous page's cover <link rel="preload"> tags
    // during client-side navigation. Only accept a cover whose AniList ID
    // matches the episode route, and prefer an actual image on the page.
    const candidates = [
        ...[...document.querySelectorAll<HTMLImageElement>("img")].map(
            (image) => image.currentSrc || image.src,
        ),
        ...[
            ...document.querySelectorAll<HTMLLinkElement>(
                'link[rel="preload"][as="image"][href*="/anime/anilist/cover/"]',
            ),
        ].map((link) => link.href),
    ];
    const coverId = new RegExp(`^bx${anilistId}(?:[-.]|$)`, "i");
    return (
        candidates.find((candidate) => {
            const match = candidate.match(ANILIST_COVER_REGEX);
            return Boolean(match?.[1] && coverId.test(match[1]));
        }) || null
    );
};

const getCoverUrl = (anilistId: number): string | null => {
    const cover = getSiteCoverUrl(anilistId);
    const match = cover?.match(ANILIST_COVER_REGEX);
    if (!match?.[1]) return null;

    // LunarX's cover proxy rejects requests without a site referer, and the
    // extension renders covers with referrerPolicy="no-referrer". Use the
    // underlying AniList asset instead.
    return `https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/${match[1]}`;
};

const getTitle = (): string | null => {
    const metaTitle = document
        .querySelector<HTMLMetaElement>('meta[name="video:series"]')
        ?.content?.trim();
    if (metaTitle) return metaTitle;

    const heading = document.querySelector("h1")?.textContent?.trim();
    if (heading) return heading;

    return (
        document.title
            .match(/^(.*?)\s+-\s+Episode\s+\d+(?:\.\d+)?\s*\|\s*Lunar$/i)?.[1]
            ?.trim() || null
    );
};

const getEpisodeTitle = (
    anilistId: number,
    seasonNumber: number,
    episodeNumber: number,
): string | null => {
    const labels = [
        ...document.querySelectorAll<HTMLSpanElement>(
            "header span.min-w-0.truncate.italic, span.min-w-0.truncate.italic",
        ),
    ];
    const domTitle =
        labels
            .map((label) => normalizeText(label.textContent))
            .find((title): title is string => Boolean(title)) ??
        normalizeText(
            document.querySelector<HTMLHeadingElement>("h2.mt-3.line-clamp-2")
                ?.textContent,
        );

    if (Number.isSafeInteger(anilistId) && anilistId > 0) {
        const apiTitle = requestApiEpisodeTitle(
            anilistId,
            seasonNumber,
            episodeNumber,
        );
        if (apiTitle) return apiTitle;
    }
    return domTitle;
};

const lunarxStrategy: AnimeSite = {
    displayName: "LunarX",
    domains: ["lunarx.cz", "lunarx.lol"],
    directVideo: true,
    iframe_src: ["flixcloud.cc"],

    getAnimeMetadata: () => {
        const match = window.location.pathname.match(EPISODE_PATH_REGEX);
        if (!match?.[1] || !match[3])
            return { title: null, episode: null, coverUrl: null };

        const anilistId = Number(match[1]);
        const seasonNumber = Number(match[2]);
        const episodeNumber = Number(match[3]);
        // The route may keep the parent series' AniList ID while selecting a
        // later season whose cover has its own AniList ID. Resolve that ID so
        // the cover cannot fall back to the parent/previous season's artwork.
        const coverAnilistId =
            requestApiSeasonAnilistId(anilistId, seasonNumber) ?? anilistId;
        const episodeName = getEpisodeTitle(
            anilistId,
            seasonNumber,
            episodeNumber,
        );
        return {
            title: getTitle(),
            episode: `Episode ${match[3]}`,
            episodeName:
                episodeName && episodeName !== `Episode ${match[3]}`
                    ? episodeName
                    : null,
            coverUrl: getCoverUrl(coverAnilistId),
            anilistId:
                Number.isSafeInteger(coverAnilistId) && coverAnilistId > 0
                    ? coverAnilistId
                    : undefined,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default lunarxStrategy;
