import { storage } from "wxt/utils/storage";

const CACHE_PREFIX = "anilist_cover:";

interface CachedCover {
    coverUrl: string;
    cachedAt: number;
}

export async function getCachedCover(title: string): Promise<string | null> {
    const key = `${CACHE_PREFIX}${normalizeTitle(title)}`;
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
    const key = `${CACHE_PREFIX}${normalizeTitle(title)}`;
    const item = storage.defineItem<CachedCover | null>(`local:${key}`, {
        fallback: null,
    });

    await item.setValue({
        coverUrl,
        cachedAt: Date.now(),
    });
}

function normalizeTitle(title: string): string {
    return title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "")
        .slice(0, 100);
}
