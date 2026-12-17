import { fetchAniListCoverByTitle, fetchAnilistCover } from "./api";
import { getCachedCover, setCachedCover } from "./cache";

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
