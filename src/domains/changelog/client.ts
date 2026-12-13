/**
 * Changelog API Client
 * Fetches and caches changelog entries from backend
 */

import type { ChangelogEntry, ChangelogsQueryParams } from "@/shared/api";
import { apiClient, safeApiCall } from "@/shared/api";
import { changelogs as changelogsStorage } from "@/shared/storage";
import { getExtensionVersion } from "@/shared/version";

/**
 * Fetch changelogs from backend and update storage
 */
export async function fetchChangelogs(
    params: ChangelogsQueryParams = {},
): Promise<ChangelogEntry[] | null> {
    return safeApiCall(async () => {
        const version = getExtensionVersion();
        const { changelog_cache } =
            await browser.storage.local.get("changelog_cache");
        const key = `${version}-${String(params.limit)}`;
        if (
            typeof changelog_cache === "object" &&
            changelog_cache &&
            "key" in changelog_cache &&
            changelog_cache.key === key &&
            "until" in changelog_cache &&
            typeof changelog_cache.until === "number" &&
            changelog_cache.until > Date.now()
        ) {
            return changelogsStorage.getValue();
        }
        const data = await apiClient.getChangelogs(params);
        await changelogsStorage.setValue(data);
        await browser.storage.local.set({
            changelog_cache: { key, until: Date.now() + 86400000 },
        });
        return data;
    });
}

/**
 * Get cached changelogs from storage
 */
export async function getCachedChangelogs(): Promise<ChangelogEntry[]> {
    return changelogsStorage.getValue();
}

/**
 * Subscribe to changelog changes
 */
export function watchChangelogs(
    callback: (entries: ChangelogEntry[]) => void,
): () => void {
    return changelogsStorage.watch(callback);
}
