import leaderboardIcon from "@/assets/icons/leaderboard.svg";
import scheduleIcon from "@/assets/icons/schedule.svg";
import { MaskIcon } from "@/shared/ui/components/MaskIcon";
import { SectionLabel } from "@/shared/ui/components/SectionLabel";

interface WatchTimeSummaryProps {
    /** Watch time today, in ms. `undefined` while no source is available. */
    todayMs?: number;
    /** Watch time this week, in ms. `undefined` while no source is available. */
    weekMs?: number;
}

function formatWatchTime(ms?: number): string {
    if (ms === undefined) return "—";

    const totalMinutes = Math.floor(Math.max(0, ms) / 60000);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

interface StatCardProps {
    label: string;
    icon: string;
    iconClassName: string;
    value: string;
    valueClassName: string;
}

function StatCard({
    label,
    icon,
    iconClassName,
    value,
    valueClassName,
}: StatCardProps) {
    return (
        <div className="flex h-full min-w-0 flex-1 flex-col rounded-lg border border-outline-variant bg-surface-container p-3">
            <div className="flex items-center justify-between">
                <SectionLabel>{label}</SectionLabel>
                <MaskIcon src={icon} box={15} className={iconClassName} />
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center">
                <p
                    className={`font-display font-bold text-[28px] leading-8.5 tracking-[-0.7px] tabular-nums whitespace-nowrap ${valueClassName}`}
                >
                    {value}
                </p>
            </div>
        </div>
    );
}

export function WatchTimeSummary({ todayMs, weekMs }: WatchTimeSummaryProps) {
    return (
        <section className="flex min-h-0 flex-1 flex-col gap-2">
            <SectionLabel>Watchtime</SectionLabel>
            <div className="flex min-h-0 flex-1 gap-3">
                <StatCard
                    label="Today"
                    icon={scheduleIcon}
                    iconClassName="text-on-surface-variant"
                    value={formatWatchTime(todayMs)}
                    valueClassName="text-on-surface"
                />
                <StatCard
                    label="This week"
                    icon={leaderboardIcon}
                    iconClassName="text-primary"
                    value={formatWatchTime(weekMs)}
                    valueClassName="text-primary"
                />
            </div>
        </section>
    );
}
