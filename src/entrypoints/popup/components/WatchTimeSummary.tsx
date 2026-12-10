import { ChartNoAxesColumn, Clock, type LucideIcon } from "lucide-react";
import type { UserStatsResponse } from "@/shared/api";
import { SectionLabel } from "@/shared/ui/components/SectionLabel";

interface WatchTimeSummaryProps {
    userStats: UserStatsResponse | null;
    pendingWatchTimeSeconds: number;
}

function formatWatchTime(seconds?: number): string {
    if (seconds === undefined || seconds === null) return "—";

    const totalMinutes = Math.floor(Math.max(0, seconds) / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

interface StatCardProps {
    label: string;
    icon: LucideIcon;
    iconClassName: string;
    value: string;
    valueClassName: string;
}

function StatCard({
    label,
    icon: Icon,
    iconClassName,
    value,
    valueClassName,
}: StatCardProps) {
    return (
        <div className="flex h-full min-w-0 flex-1 flex-col rounded-lg border border-outline-variant bg-surface-container p-3">
            <div className="flex items-center justify-between">
                <SectionLabel>{label}</SectionLabel>
                <Icon size={15} className={iconClassName} aria-hidden="true" />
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

export function WatchTimeSummary({
    userStats,
    pendingWatchTimeSeconds,
}: WatchTimeSummaryProps) {
    const todaySeconds =
        (userStats?.stats?.daily?.watchSeconds ?? 0) + pendingWatchTimeSeconds;
    const weekSeconds =
        (userStats?.stats?.weekly?.watchSeconds ?? 0) + pendingWatchTimeSeconds;

    return (
        <section className="flex min-h-0 flex-1 flex-col gap-2">
            <SectionLabel>Watchtime</SectionLabel>
            <div className="flex min-h-0 flex-1 gap-3">
                <StatCard
                    label="Today"
                    icon={Clock}
                    iconClassName="text-on-surface-variant"
                    value={formatWatchTime(todaySeconds)}
                    valueClassName="text-on-surface"
                />
                <StatCard
                    label="This week"
                    icon={ChartNoAxesColumn}
                    iconClassName="text-primary"
                    value={formatWatchTime(weekSeconds)}
                    valueClassName="text-primary"
                />
            </div>
        </section>
    );
}
