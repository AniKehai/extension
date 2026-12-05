import { fetchAniListCoverByTitle } from "./api";
import { getCachedCover, setCachedCover } from "./cache";

export async function fetchAniListCoverWithFallback(
    title: string,
): Promise<string | null> {
    if (!title || title.trim() === "") return null;

    const cached = await getCachedCover(title);
    if (cached) return cached;

    const coverUrl = await fetchAniListCoverByTitle(title);
    if (coverUrl) {
        await setCachedCover(title, coverUrl);
        return coverUrl;
    }

    return null;
}

export async function resolveCoverUrl(
    siteCoverUrl: string | null | undefined,
    title: string | null | undefined,
): Promise<string | null> {
    if (siteCoverUrl && siteCoverUrl.trim() !== "") {
        return siteCoverUrl;
    }

    if (title && title.trim() !== "") {
        return fetchAniListCoverWithFallback(title);
    }

    return null;
}
