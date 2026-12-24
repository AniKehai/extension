import { ChartNoAxesColumn, Clock, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { SectionLabel } from "@/shared/ui/components/SectionLabel";
import { formatWatchTime } from "./formatWatchTime";

interface WatchTimeSummaryProps {
    todaySeconds: number;
    weekSeconds: number;
    onManage?: (view: "account") => void;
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
    todaySeconds,
    weekSeconds,
    onManage,
}: WatchTimeSummaryProps) {
    return (
        <section className="flex min-h-0 flex-1 flex-col gap-2">
            <div className="flex items-center justify-between">
                <SectionLabel>Watch time</SectionLabel>
                {onManage && (
                    <button
                        type="button"
                        className="cursor-pointer text-xs leading-3.5 text-primary hover:underline"
                        onClick={() => onManage("account")}
                    >
                        Sync off · Manage in Account
                    </button>
                )}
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
