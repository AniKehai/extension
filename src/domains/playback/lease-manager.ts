import { storage } from "wxt/utils/storage";
import type { AnimeMetadata, ProgressStats } from "@/shared/types";

/**
 * TabId branded type
 */
export type TabId = number & { __brand: "TabId" };

/**
 * Lease candidate representing a tab that could hold the active session
 */
export interface LeaseCandidate {
    tabId: TabId;
    siteKey: string;
    isPlaying: boolean;
    isAudible: boolean;
    isFocusedWindow: boolean;
    isPip: boolean;
    lastHeartbeatAt: number;
    metadata: AnimeMetadata;
    progress: ProgressStats;
}

/**
 * Lease state persisted to storage.session
 */
export interface LeaseState {
    candidates: LeaseCandidate[];
    currentLeaseHolder: TabId | null;
    lastPriorityCheck: number;
}

/**
 * Priority levels for lease candidates
 */
export enum LeasePriority {
    NONE = 0,
    FOCUSED_WINDOW = 1,
    PLAYING_AUDIBLE = 2,
    PIP = 3, // PiP is treated as playing+audible
}

/**
 * Storage key for lease state
 */
const LEASE_STATE_KEY = "session:lease_state";

/**
 * Lease state storage item
 */
const leaseStateItem = storage.defineItem<LeaseState>(LEASE_STATE_KEY, {
    fallback: {
        candidates: [],
        currentLeaseHolder: null,
        lastPriorityCheck: 0,
    },
});

/**
 * Hysteresis duration in ms - candidate must sustain higher priority for this long before lease transfer
 */
const HYSTERESIS_MS = 2500;

/**
 * Stale candidate threshold - remove candidates that haven't sent heartbeat in 60s
 */
const STALE_THRESHOLD_MS = 60_000;

/**
 * Gets the current lease state from storage
 */
export async function getLeaseState(): Promise<LeaseState> {
    return await leaseStateItem.getValue();
}

/**
 * Saves the lease state to storage
 */
export async function saveLeaseState(state: LeaseState): Promise<void> {
    await leaseStateItem.setValue(state);
}

/**
 * Calculates the priority of a lease candidate
 * Priority: PiP/Playing+Audible > Focused Window > Most Recent
 */
export function calculatePriority(candidate: LeaseCandidate): LeasePriority {
    // PiP or Playing+Audible always wins
    if (candidate.isPip || (candidate.isPlaying && candidate.isAudible)) {
        return LeasePriority.PIP;
    }
    // Focused window is second priority
    if (candidate.isFocusedWindow) {
        return LeasePriority.FOCUSED_WINDOW;
    }
    // Otherwise no special priority (falls back to most recent via lastHeartbeatAt)
    return LeasePriority.NONE;
}

/**
 * Compares two candidates by priority and recency
 * Returns positive if a > b, negative if a < b, 0 if equal
 */
export function compareCandidates(
    a: LeaseCandidate,
    b: LeaseCandidate,
): number {
    const priorityA = calculatePriority(a);
    const priorityB = calculatePriority(b);

    if (priorityA !== priorityB) {
        return priorityA - priorityB;
    }

    // Same priority - most recent heartbeat wins
    return b.lastHeartbeatAt - a.lastHeartbeatAt;
}

/**
 * Finds the best candidate from the current list
 */
export function findBestCandidate(
    candidates: LeaseCandidate[],
): LeaseCandidate | null {
    if (candidates.length === 0) return null;

    const first = candidates[0];
    if (!first) return null;
    let best: LeaseCandidate = first;
    for (let i = 1; i < candidates.length; i++) {
        const candidate = candidates[i];
        if (!candidate) continue;
        if (compareCandidates(candidate, best) > 0) {
            best = candidate;
        }
    }
    return best;
}

/**
 * Updates or adds a candidate based on heartbeat from content script
 */
export async function updateCandidate(
    candidate: LeaseCandidate,
): Promise<void> {
    const state = await getLeaseState();

    // Remove stale candidates
    const now = Date.now();
    const freshCandidates = state.candidates.filter(
        (c) => now - c.lastHeartbeatAt < STALE_THRESHOLD_MS,
    );

    // Update or add the candidate
    const existingIndex = freshCandidates.findIndex(
        (c) => c.tabId === candidate.tabId,
    );
    if (existingIndex >= 0) {
        freshCandidates[existingIndex] = candidate;
    } else {
        freshCandidates.push(candidate);
    }

    // Find best candidate
    const bestCandidate = findBestCandidate(freshCandidates);
    const newLeaseHolder = bestCandidate?.tabId ?? null;

    // Handle lease transfer with hysteresis
    let shouldTransfer = false;
    if (newLeaseHolder !== state.currentLeaseHolder) {
        if (state.currentLeaseHolder === null) {
            // No current holder - take it immediately
            shouldTransfer = true;
        } else {
            // Check if new candidate has sustained higher priority
            const currentHolder = freshCandidates.find(
                (c) => c.tabId === state.currentLeaseHolder,
            );
            const newHolder = freshCandidates.find(
                (c) => c.tabId === newLeaseHolder,
            );

            if (currentHolder && newHolder) {
                const currentPriority = calculatePriority(currentHolder);
                const newPriority = calculatePriority(newHolder);

                if (newPriority > currentPriority) {
                    // New candidate has strictly higher priority
                    if (now - state.lastPriorityCheck >= HYSTERESIS_MS) {
                        shouldTransfer = true;
                    }
                } else if (newPriority === currentPriority) {
                    // Same priority - check if new is more recent
                    if (
                        newHolder.lastHeartbeatAt >
                        currentHolder.lastHeartbeatAt
                    ) {
                        if (now - state.lastPriorityCheck >= HYSTERESIS_MS) {
                            shouldTransfer = true;
                        }
                    }
                }
            }
        }
    }

    const newState: LeaseState = {
        candidates: freshCandidates,
        currentLeaseHolder: shouldTransfer
            ? newLeaseHolder
            : state.currentLeaseHolder,
        lastPriorityCheck: shouldTransfer ? now : state.lastPriorityCheck,
    };

    await saveLeaseState(newState);
}

/**
 * Removes a candidate (tab closed, navigated away, etc.)
 */
export async function removeCandidate(tabId: TabId): Promise<void> {
    const state = await getLeaseState();
    const freshCandidates = state.candidates.filter((c) => c.tabId !== tabId);

    let newLeaseHolder = state.currentLeaseHolder;
    if (state.currentLeaseHolder === tabId) {
        const best = findBestCandidate(freshCandidates);
        newLeaseHolder = best?.tabId ?? null;
    }

    await saveLeaseState({
        candidates: freshCandidates,
        currentLeaseHolder: newLeaseHolder,
        lastPriorityCheck: Date.now(),
    });
}

/**
 * Gets the current lease holder's candidate info
 */
export async function getCurrentLeaseHolder(): Promise<LeaseCandidate | null> {
    const state = await getLeaseState();
    if (state.currentLeaseHolder === null) return null;
    return (
        state.candidates.find((c) => c.tabId === state.currentLeaseHolder) ??
        null
    );
}

/**
 * Checks if a specific tab currently holds the lease
 */
export async function holdsLease(tabId: TabId): Promise<boolean> {
    const state = await getLeaseState();
    return state.currentLeaseHolder === tabId;
}

/**
 * Clears all lease state (e.g., on logout)
 */
export async function clearLeaseState(): Promise<void> {
    await saveLeaseState({
        candidates: [],
        currentLeaseHolder: null,
        lastPriorityCheck: 0,
    });
}

/**
 * Hydrates lease state from storage on startup
 * Called from background index.ts
 */
export async function hydrateLeaseState(): Promise<void> {
    // Just accessing the storage item initializes it with fallback if needed
    await getLeaseState();
}
