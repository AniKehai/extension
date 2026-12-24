import { Trophy } from "lucide-react";
import { Switch } from "@/shared/ui/components/Switch";
import { formatWatchTime } from "./formatWatchTime";
import type { SectionProps } from "./SettingsGroup";

const periods = [
    ["daily", "Today"],
    ["weekly", "This week"],
    ["monthly", "This month"],
    ["allTime", "All time"],
] as const;

export function AccountLeaderboard({ status }: SectionProps) {
    const stats = status.userStats?.stats;
    const paused = status.optOutPending && !status.savingParticipation;
    return (
        <section
            aria-label="Leaderboard"
            className="rounded-xl border border-outline-variant bg-surface-container"
        >
            <div className="flex items-center gap-2 px-3.5 py-3">
                <Trophy size={17} className="text-amber" aria-hidden />
                <h3 className="text-sm font-semibold text-on-surface">
                    Leaderboard
                </h3>
            </div>
            {stats && (
                <table
                    aria-label="Your rank and watch time"
                    className="w-full text-right text-xs tabular-nums text-on-surface"
                >
                    <thead className="bg-surface-high/60 text-on-surface-variant">
                        <tr>
                            <th
                                scope="col"
                                className="py-1.5 pl-3.5 text-left font-medium"
                            >
                                Period
                            </th>
                            <th scope="col" className="font-medium">
                                Rank
                            </th>
                            <th scope="col" className="pr-3.5 font-medium">
                                Watch time
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/50">
                        {periods.map(([period, label]) => {
                            const rank = status.watchRank(period);
                            return (
                                <tr key={period}>
                                    <th
                                        scope="row"
                                        className="py-2 pl-3.5 text-left font-medium text-on-surface-variant"
                                    >
                                        {label}
                                    </th>
                                    <td className="font-semibold text-primary">
                                        {rank === undefined ? (
                                            "—"
                                        ) : rank ? (
                                            `#${rank}`
                                        ) : (
                                            <span className="text-on-surface-variant">
                                                Unranked
                                            </span>
                                        )}
                                    </td>
                                    <td
                                        className="pr-3.5 font-semibold"
                                        title={
                                            status.hasEstimates
                                                ? "Estimated until upload. Time counts toward the UTC period when uploaded."
                                                : undefined
                                        }
                                    >
                                        {status.hasEstimates && "≈ "}
                                        {formatWatchTime(
                                            status.watchSeconds(period),
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
            <div className="flex items-center gap-3 border-t border-outline-variant px-3.5 py-2.5">
                <div className="flex-1">
                    <p className="text-[13px] font-semibold text-on-surface">
                        Public leaderboard
                    </p>
                    <p className="text-xs leading-4 text-on-surface-variant">
                        Sync watch time. For server members, rankings show your
                        Discord ID, username, display name, avatar, rank and
                        watch time publicly. Turning this off discards unsynced
                        time.
                    </p>
                    {paused && (
                        <>
                            <p
                                role="status"
                                className="mt-1 text-xs text-amber"
                            >
                                Sharing paused. Retry to opt out or switch on to
                                resume.
                            </p>
                            <button
                                type="button"
                                className="mt-1 text-xs font-semibold text-primary hover:underline"
                                onClick={() =>
                                    status.toggleLeaderboardOptIn(false)
                                }
                            >
                                Retry opt-out
                            </button>
                        </>
                    )}
                </div>
                <Switch
                    checked={!paused && status.leaderboardOptIn}
                    onChange={status.toggleLeaderboardOptIn}
                    label="Public leaderboard participation"
                />
            </div>
        </section>
    );
}
