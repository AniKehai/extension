import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EPISODE_PATH_REGEX = /^\/anime\/(\d+)\/(\d+)\/(\d+(?:\.\d+)?)\/?$/;
const ANILIST_COVER_REGEX =
    /\/anime\/anilist\/cover\/(?:medium|large)\/([^/?#]+)$/;
const API_BASE_URL = "https://api.lunarx.cz";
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
    if (typeof value !== "string") return null;
    const text = value.replace(/\s+/g, " ").trim();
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

// Polls share a pending entry and reuse the same response across episodes.
const infoCache = new Map<
    number,
    { data: LunarxAnimeInfo | null; expires: number }
>();

function requestInfo(id: number): LunarxAnimeInfo | null {
    if (!Number.isSafeInteger(id) || id <= 0) return null;
    const cached = infoCache.get(id);
    if (cached && cached.expires > Date.now()) return cached.data;
    infoCache.delete(id);
    if (infoCache.size >= 24) {
        const oldest = infoCache.keys().next().value;
        if (oldest !== undefined) infoCache.delete(oldest);
    }
    const entry: { data: LunarxAnimeInfo | null; expires: number } = {
        data: null,
        expires: Infinity,
    };
    infoCache.set(id, entry);
    void fetch(`${API_BASE_URL}/api/anidb/info?anilistId=${id}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
    })
        .then(async (response) => {
            if (!response.ok) return;
            const data: LunarxAnimeInfo = await response.json();
            if (
                (!data.episodes && !data.seasons) ||
                (data.episodes != null && !Array.isArray(data.episodes)) ||
                (data.seasons != null && !Array.isArray(data.seasons))
            )
                return;
            entry.data = data;
        })
        .catch(() => {
            // Network errors and timeouts retry on a later poll.
        })
        .finally(() => {
            entry.expires = Date.now() + (entry.data ? 600000 : 30000);
        });
    return null;
}

function requestApiEpisodeTitle(
    anilistId: number,
    episodeNumber: number,
): string | null {
    const target = requestInfo(anilistId);
    if (!target) return null;
    const episode = target.episodes?.find(
        (entry) => Number(entry?.number ?? entry?.episode) === episodeNumber,
    );
    const title =
        normalizeText(episode?.titles?.en) ??
        normalizeText(episode?.title) ??
        normalizeText(episode?.episode_title);
    return title && !isGenericEpisodeTitle(title) ? title : null;
}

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
    anilistId: number | undefined,
    episodeNumber: number,
): string | null => {
    const labels = [
        ...document.querySelectorAll<HTMLSpanElement>(
            "header span.min-w-0.truncate.italic, span.min-w-0.truncate.italic",
        ),
    ];
    const domTitle = [
        ...labels.map((label) => normalizeText(label.textContent)),
        normalizeText(
            document.querySelector("h2.mt-3.line-clamp-2")?.textContent,
        ),
    ].find((title) => title && !isGenericEpisodeTitle(title));
    return (
        domTitle ??
        (anilistId ? requestApiEpisodeTitle(anilistId, episodeNumber) : null)
    );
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
        const seasonId =
            seasonNumber === 1
                ? anilistId
                : requestInfo(anilistId)?.seasons?.find(
                      (entry) =>
                          entry?.anilistId &&
                          Number.isSafeInteger(entry.anilistId) &&
                          entry.anilistId > 0 &&
                          hasSeasonTitle(entry, seasonNumber),
                  )?.anilistId;
        const coverAnilistId = seasonId ?? anilistId;
        const episodeName = getEpisodeTitle(
            seasonId ?? undefined,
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
