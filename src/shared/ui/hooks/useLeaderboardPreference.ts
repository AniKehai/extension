import { useCallback, useEffect, useRef, useState } from "react";
import { updateLeaderboardOptIn } from "@/domains/leaderboard";
import { logger } from "@/shared/logger";
import { leaderboardOptIn } from "@/shared/storage";

export function useLeaderboardPreference(
    isAuthenticated: boolean,
    setError: (message: string | null) => void,
) {
    const [leaderboardOptInState, setLeaderboardOptInState] = useState(false);
    useEffect(() => {
        let initial = true;
        const stop = leaderboardOptIn.watch((value) => {
            initial = false;
            setLeaderboardOptInState(value);
        });
        void leaderboardOptIn
            .getValue()
            .then((value) => {
                if (initial) setLeaderboardOptInState(value);
            })
            .catch(() => setError("Could not load leaderboard preference."));
        return () => {
            initial = false;
            stop();
        };
    }, [setError]);
    const leaderboardSyncIdRef = useRef(0);

    const toggleLeaderboardOptIn = useCallback(
        async (next: boolean) => {
            const previous = leaderboardOptInState;
            const syncId = ++leaderboardSyncIdRef.current;

            // Clear any previous error
            setError(null);

            // Optimistic update: local state and storage first
            setLeaderboardOptInState(next);
            try {
                await leaderboardOptIn.setValue(next);
            } catch (err) {
                if (syncId === leaderboardSyncIdRef.current) {
                    setLeaderboardOptInState(previous);
                }
                logger.error(
                    "[popup] failed to update leaderboard opt-in (local)",
                    err,
                );
                return;
            }

            // Then call API if authenticated
            if (isAuthenticated) {
                try {
                    const updated = await updateLeaderboardOptIn(next);
                    if (syncId === leaderboardSyncIdRef.current) {
                        // Reconcile with server response
                        setLeaderboardOptInState(updated.leaderboardOptIn);
                    }
                } catch (err) {
                    // Rollback on API failure
                    if (syncId === leaderboardSyncIdRef.current) {
                        setLeaderboardOptInState(previous);
                        await leaderboardOptIn.setValue(previous);
                    }
                    logger.error(
                        "[popup] failed to update leaderboard opt-in (API)",
                        err,
                    );
                    // Surface error to UI
                    if (syncId === leaderboardSyncIdRef.current) {
                        setError(
                            err instanceof Error
                                ? err.message
                                : "Failed to update leaderboard preference",
                        );
                    }
                }
            }
        },
        [
            leaderboardOptInState,
            isAuthenticated, // Clear any previous error
            setError,
        ],
    );
    return { leaderboardOptIn: leaderboardOptInState, toggleLeaderboardOptIn };
}
