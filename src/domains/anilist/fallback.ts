import { fetchAniListCoverByTitle } from "./api";
import { getCachedCover, setCachedCover } from "./cache";

/**
 * Fetches a cover from AniList with caching fallback
 * Used when site strategy returns no coverUrl or sanitization rejects it
 */
export async function fetchAniListCoverWithFallback(
    title: string,
): Promise<string | null> {
    if (!title || title.trim() === "") return null;

    // First check cache
    const cached = await getCachedCover(title);
    if (cached) return cached;

    // Fetch from AniList
    const coverUrl = await fetchAniListCoverByTitle(title);
    if (coverUrl) {
        // Cache the result
        await setCachedCover(title, coverUrl);
        return coverUrl;
    }

    return null;
}

/**
 * Attempts to get a cover URL with universal fallback
 * Used by background when site strategy fails
 */
export async function resolveCoverUrl(
    siteCoverUrl: string | null | undefined,
    title: string | null | undefined,
): Promise<string | null> {
    // If site provides a valid cover, use it
    if (siteCoverUrl && siteCoverUrl.trim() !== "") {
        return siteCoverUrl;
    }

    // Otherwise try AniList fallback
    if (title && title.trim() !== "") {
        return fetchAniListCoverWithFallback(title);
    }

    return null;
}
