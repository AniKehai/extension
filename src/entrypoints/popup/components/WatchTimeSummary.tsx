import { ChartNoAxesColumn, Clock, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { SectionLabel } from "@/shared/ui/components/SectionLabel";

import type { ExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";

interface WatchTimeSummaryProps {
    sync: ExtensionStatus["sync"];
    todaySeconds: number;
    weekSeconds: number;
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
            <div className="grid min-h-0 flex-1 place-items-center overflow-clip">
                <AnimatePresence initial={false}>
                    <motion.p
                        key={value}
                        initial={{ y: 10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -10, opacity: 0 }}
                        transition={{ duration: 0.23, ease: "easeOut" }}
                        className={`col-start-1 row-start-1 font-display font-bold text-[28px] leading-8.5 tracking-[-0.7px] tabular-nums whitespace-nowrap ${valueClassName}`}
                    >
                        {value}
                    </motion.p>
                </AnimatePresence>
            </div>
        </div>
    );
}

export function WatchTimeSummary({
    sync,
    todaySeconds,
    weekSeconds,
}: WatchTimeSummaryProps) {
    return (
        <section className="flex min-h-0 flex-1 flex-col gap-2">
            <div className="flex items-center justify-between gap-1">
                <SectionLabel>Watchtime</SectionLabel>
                <span
                    role="status"
                    className={`text-[11px] font-medium tabular-nums ${sync.warning ? "text-amber" : "text-on-surface-variant"}`}
                >
                    {sync.label}
                </span>
            </div>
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
