/**
 * Changelog API Client
 * Fetches and caches changelog entries from backend
 */

import type { ChangelogEntry, ChangelogsQueryParams } from "@/shared/api";
import { apiClient, safeApiCall } from "@/shared/api";
import { changelogs as changelogsStorage } from "@/shared/storage";

/**
 * Fetch changelogs from backend and update storage
 */
export async function fetchChangelogs(
    params: ChangelogsQueryParams = {},
): Promise<ChangelogEntry[] | null> {
    return safeApiCall(async () => {
        const data = await apiClient.getChangelogs(params);
        await changelogsStorage.setValue(data);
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
