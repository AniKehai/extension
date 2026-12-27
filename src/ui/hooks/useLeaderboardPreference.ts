import { useCallback, useEffect, useRef, useState } from "react";
import { leaderboardOptIn } from "@/shared/storage";
import { setLeaderboardOptIn } from "../lib/runtime-messages";
import { usePreference } from "./usePreference";

export function useLeaderboardPreference(
    isAuthenticated: boolean,
    setError: (message: string | null) => void,
) {
    const [saved] = usePreference(leaderboardOptIn, false, setError);
    const [pending, setPending] = useState<boolean | null>(null);
    const revision = useRef(0);

    useEffect(() => {
        if (!isAuthenticated) {
            revision.current++;
            setPending(null);
        }
    }, [isAuthenticated]);

    const toggleLeaderboardOptIn = useCallback(
        async (next: boolean) => {
            if (!isAuthenticated) return;
            const id = ++revision.current;
            setError(null);
            setPending(next);
            try {
                await setLeaderboardOptIn(next);
            } catch {
                if (revision.current === id)
                    setError(
                        "Could not save leaderboard participation. Please try again.",
                    );
            } finally {
                if (revision.current === id) setPending(null);
            }
        },
        [isAuthenticated, setError],
    );

    return {
        leaderboardOptIn: pending ?? saved,
        savingParticipation: pending !== null,
        toggleLeaderboardOptIn,
    };
}
