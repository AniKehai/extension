import { storage } from "wxt/utils/storage";
import { logger } from "@/shared/logger";

const ANILIST_TIMEOUT_MS = 10_000;

export async function fetchAnilistCover(
    anilistId: number,
): Promise<string | null> {
    const query = `
        query ($id: Int) {
            Media (id: $id, type: ANIME) {
                coverImage {
                    extraLarge
                }
            }
        }
    `;

    try {
        const controller = new AbortController();
        const timeout = setTimeout(
            () => controller.abort(),
            ANILIST_TIMEOUT_MS,
        );

        const res = await fetch("https://graphql.anilist.co", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify({
                query,
                variables: { id: anilistId },
            }),
            signal: controller.signal,
        });

        clearTimeout(timeout);

        if (!res.ok) {
            logger.error("AniList API Error:", res.status, await res.text());
            return null;
        }

        const json = await res.json();
        return json.data?.Media?.coverImage?.extraLarge || null;
    } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
            logger.error("AniList API Error: request timed out");
        } else {
            logger.error("AniList API Error:", error);
        }
        return null;
    }
}

export async function fetchAniListCoverByTitle(
    animeTitle: string,
): Promise<string | null> {
    const query = `
        query ($search: String) {
            Media (search: $search, type: ANIME) {
                id
                coverImage {
                    large
                }
            }
        }
    `;

    try {
        const controller = new AbortController();
        const timeout = setTimeout(
            () => controller.abort(),
            ANILIST_TIMEOUT_MS,
        );

        const response = await fetch("https://graphql.anilist.co", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query, variables: { search: animeTitle } }),
            signal: controller.signal,
        });

        clearTimeout(timeout);

        if (!response.ok) {
            logger.error(
                "AniList API Error (by title):",
                response.status,
                await response.text(),
            );
            return null;
        }

        const data = await response.json();
        return data?.data?.Media?.coverImage?.large || null;
    } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
            logger.error("AniList API Error (by title): request timed out");
        } else {
            logger.error("AniList API Error (by title):", error);
        }
        return null;
    }
}

const CACHE_PREFIX = "anilist_cover_v2:";

interface CachedCover {
    coverUrl: string;
    cachedAt: number;
}

export async function getCachedCover(title: string): Promise<string | null> {
    const key = `${CACHE_PREFIX}${title}`;
    const item = storage.defineItem<CachedCover | null>(`local:${key}`, {
        fallback: null,
    });

    const cached = await item.getValue();
    if (!cached) return null;

    const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;
    if (Date.now() - cached.cachedAt > CACHE_TTL_MS) {
        await item.setValue(null);
        return null;
    }

    return cached.coverUrl;
}

export async function setCachedCover(
    title: string,
    coverUrl: string,
): Promise<void> {
    const key = `${CACHE_PREFIX}${title}`;
    const item = storage.defineItem<CachedCover | null>(`local:${key}`, {
        fallback: null,
    });

    await item.setValue({
        coverUrl,
        cachedAt: Date.now(),
    });
}

const pending = new Map<string, Promise<string | null>>();
const misses = new Map<string, number>();

async function lookup(key: string, fetchCover: () => Promise<string | null>) {
    const cached = await getCachedCover(key);
    if (cached) return cached;
    const cover = await fetchCover();
    if (cover) await setCachedCover(key, cover);
    else {
        for (const [title, until] of misses) {
            if (until <= Date.now()) misses.delete(title);
        }
        misses.set(key, Date.now() + 60_000);
    }
    return cover;
}

function cachedLookup(key: string, fetchCover: () => Promise<string | null>) {
    if ((misses.get(key) ?? 0) > Date.now()) return Promise.resolve(null);
    const existing = pending.get(key);
    if (existing) return existing;
    const request = lookup(key, fetchCover).finally(() => pending.delete(key));
    pending.set(key, request);
    return request;
}

export async function fetchAniListCoverWithFallback(
    title: string,
): Promise<string | null> {
    const normalized = title.trim().normalize("NFC").toLowerCase();
    if (!normalized) return null;
    return cachedLookup(`title:${normalized}`, () =>
        fetchAniListCoverByTitle(title),
    );
}

export async function resolveCoverUrl(
    siteCoverUrl: string | null | undefined,
    title: string | null | undefined,
    anilistId?: number,
): Promise<string | null> {
    if (siteCoverUrl?.trim()) return siteCoverUrl;
    if (anilistId) {
        const cover = await cachedLookup(`id:${anilistId}`, () =>
            fetchAnilistCover(anilistId),
        );
        if (cover) return cover;
    }
    return title ? fetchAniListCoverWithFallback(title) : null;
}
