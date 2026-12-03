import { useCallback, useEffect, useState } from "react";
import type { AnimeMetadata, ProgressStats } from "@/shared/types";
import type { LeaseCandidate, TabId } from "./lease-manager";
import {
    getCurrentLeaseHolder,
    holdsLease,
    removeCandidate,
    updateCandidate,
} from "./lease-manager";

/**
 * Hook for background script to manage session lease
 * Provides reactive updates when lease holder changes
 */
export function useSessionLease() {
    const [currentHolder, setCurrentHolder] = useState<LeaseCandidate | null>(
        null,
    );
    const [isLeaseHolder, setIsLeaseHolder] = useState(false);

    // Check current lease holder on mount
    useEffect(() => {
        const checkHolder = async () => {
            const holder = await getCurrentLeaseHolder();
            setCurrentHolder(holder);
        };
        checkHolder();
    }, []);

    /**
     * Registers a heartbeat from a content script
     * Updates the candidate and checks for lease changes
     */
    const registerHeartbeat = useCallback(async (candidate: LeaseCandidate) => {
        await updateCandidate(candidate);
        const holder = await getCurrentLeaseHolder();
        setCurrentHolder(holder);
    }, []);

    /**
     * Checks if the given tab currently holds the lease
     */
    const checkLease = useCallback(async (tabId: TabId): Promise<boolean> => {
        const result = await holdsLease(tabId);
        setIsLeaseHolder(result);
        return result;
    }, []);

    /**
     * Removes a candidate (tab closed/navigated)
     */
    const unregisterTab = useCallback(async (tabId: TabId) => {
        await removeCandidate(tabId);
        const holder = await getCurrentLeaseHolder();
        setCurrentHolder(holder);
    }, []);

    /**
     * Creates a lease candidate from content script message data
     */
    const createCandidate = useCallback(
        (
            tabId: number,
            siteKey: string,
            metadata: AnimeMetadata,
            progress: ProgressStats,
            isFocusedWindow: boolean,
            isPip: boolean,
        ): LeaseCandidate => ({
            tabId: tabId as TabId,
            siteKey,
            isPlaying: !progress.isPaused,
            isAudible: !progress.isPaused && (progress.durationMs ?? 0) > 0,
            isFocusedWindow,
            isPip,
            lastHeartbeatAt: Date.now(),
            metadata: {
                title: metadata.title ?? "",
                episode: metadata.episode ?? "",
                episodeName: metadata.episodeName,
                coverUrl: metadata.coverUrl ?? "",
            },
            progress: {
                currentMs: progress.currentMs ?? 0,
                durationMs: progress.durationMs ?? 0,
                isPaused: progress.isPaused ?? false,
            },
        }),
        [],
    );

    return {
        currentHolder,
        isLeaseHolder,
        registerHeartbeat,
        checkLease,
        unregisterTab,
        createCandidate,
    };
}

/**
 * Hook for content scripts to send heartbeats to background
 * This is a placeholder - actual implementation will use runtime.sendMessage
 */
export function useContentHeartbeat() {
    const sendHeartbeat = useCallback(
        async (
            _tabId: number,
            _siteKey: string,
            _metadata: AnimeMetadata,
            _progress: ProgressStats,
            _isFocusedWindow: boolean,
            _isPip: boolean,
        ) => {
            // This will be implemented with browser.runtime.sendMessage to background
            // The background will call lease-manager.updateCandidate
        },
        [],
    );

    return { sendHeartbeat };
}
