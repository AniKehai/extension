import { useEffect, useState } from "react";
import { fetchLeaderboard } from "@/domains/leaderboard";
import type { LeaderboardEntry, LeaderboardPeriod } from "@/shared/api";
import { leaderboard as leaderboardStorage } from "@/shared/storage";
import { Pill } from "@/shared/ui/components/Pill";
import { SectionHeader } from "@/shared/ui/components/SectionHeader";
import { LeaderboardRow } from "./LeaderboardRow";

const LEADERBOARD_SIZE = 10;
const PERIODS: LeaderboardPeriod[] = ["daily", "weekly", "monthly", "all_time"];

function useLeaderboard(period: LeaderboardPeriod) {
    const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let alive = true;

        // Show cached data immediately, then refresh.
        leaderboardStorage
            .getValue()
            .then((cached) => {
                if (alive && cached?.period === period && cached.entries) {
                    setEntries(cached.entries.slice(0, LEADERBOARD_SIZE));
                    setLoading(false);
                }
            })
            .catch(() => {});

        fetchLeaderboard({ period, limit: LEADERBOARD_SIZE })
            .then((res) => {
                if (!alive) return;
                if (res) setEntries(res.entries.slice(0, LEADERBOARD_SIZE));
                setLoading(false);
            })
            .catch(() => alive && setLoading(false));

        return () => {
            alive = false;
        };
    }, [period]);

    return { entries, loading };
}
export function Leaderboard() {
    const [period, setPeriod] = useState<LeaderboardPeriod>("weekly");
    const { entries, loading } = useLeaderboard(period);
    const sorted = [...entries].sort((a, b) => a.rank - b.rank);

    const periodLabels: Record<LeaderboardPeriod, string> = {
        daily: "Daily",
        weekly: "Weekly",
        monthly: "Monthly",
        all_time: "All Time",
    };

    const periodBadge: Record<LeaderboardPeriod, string> = {
        daily: "Today",
        weekly: "This Week",
        monthly: "This Month",
        all_time: "All Time",
    };

    return (
        <section className="flex w-full flex-col gap-3">
            <SectionHeader
                eyebrow="Community"
                title="Top Watchers"
                badge={<Pill>{periodBadge[period]} · Minutes</Pill>}
            />
            <div className="flex gap-2 overflow-x-auto pb-2">
                {PERIODS.map((p) => (
                    <button
                        key={p}
                        type="button"
                        onClick={() => setPeriod(p)}
                        className={`shrink-0 rounded-full border px-4 py-1.5 font-sans text-[11px] font-medium leading-3.5 transition-colors ${
                            period === p
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-outline-variant text-on-surface-variant hover:border-primary/40"
                        }`}
                    >
                        {periodLabels[p]}
                    </button>
                ))}
            </div>
            <div className="w-full overflow-hidden rounded-2xl border border-outline-variant bg-surface-container">
                {sorted.length > 0 ? (
                    <ol>
                        {sorted.map((entry, i) => (
                            <LeaderboardRow
                                key={entry.discordId}
                                entry={entry}
                                first={i === 0}
                            />
                        ))}
                    </ol>
                ) : (
                    <p className="px-4 py-8 text-center font-sans text-[13px] leading-4.5 text-on-surface-variant">
                        {loading
                            ? "Loading leaderboard…"
                            : "No leaderboard data yet. Check back soon."}
                    </p>
                )}
            </div>
        </section>
    );
}
