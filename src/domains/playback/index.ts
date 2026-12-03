export { useContentHeartbeat, useSessionLease } from "./hooks";
export {
    calculatePriority,
    clearLeaseState,
    compareCandidates,
    findBestCandidate,
    getCurrentLeaseHolder,
    getLeaseState,
    holdsLease,
    hydrateLeaseState,
    type LeaseCandidate,
    LeasePriority,
    type LeaseState,
    removeCandidate,
    saveLeaseState,
    type TabId,
    updateCandidate,
} from "./lease-manager";
export {
    clearAnimeState,
    commitBroadcast,
    evaluateDiscordUpdate,
    getActivityPayload,
    getCurrentState,
    getRawState,
    hasActiveSession,
    updateAnimeMetadata,
    updateProgressStats,
} from "./state";
