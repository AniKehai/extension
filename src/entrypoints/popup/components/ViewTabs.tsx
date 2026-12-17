import {
    CirclePlay,
    Globe,
    type LucideIcon,
    SlidersHorizontal,
    User,
} from "lucide-react";
import { motion } from "motion/react";
import type { ViewName } from "@/shared/types";
import { useMotionPreferences } from "@/shared/ui/components/MotionPreferences";

interface TabConfig {
    view: ViewName;
    label: string;
    icon: LucideIcon;
}

export const slideTransition = {
    duration: 0.29,
    ease: [0.32, 0.72, 0, 1],
} as const;
export const tabs: TabConfig[] = [
    { view: "home", label: "Now", icon: CirclePlay },
    { view: "presence", label: "Presence", icon: SlidersHorizontal },
    { view: "sites", label: "Sites", icon: Globe },
    { view: "account", label: "Account", icon: User },
];

interface ViewTabsProps {
    view: ViewName;
    onChange: (view: ViewName) => void;
}

export function ViewTabs({ view, onChange }: ViewTabsProps) {
    const { reduced } = useMotionPreferences();
    return (
        <nav aria-label="Extension views">
            <div
                role="tablist"
                className="flex items-start gap-1 rounded-full border border-outline-variant bg-surface-container p-1"
            >
                {tabs.map((tab) => {
                    const active = tab.view === view;

                    return (
                        <motion.button
                            whileTap={{ scale: 0.97 }}
                            key={tab.view}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => onChange(tab.view)}
                            className={`relative isolate flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 font-sans font-semibold text-[11px] leading-3.5 tracking-[0.4px] whitespace-nowrap transition-colors ${
                                active
                                    ? "text-on-primary-container"
                                    : "text-on-surface-variant hover:text-on-surface"
                            }`}
                        >
                            {active && (
                                <motion.span
                                    aria-hidden
                                    layoutId={
                                        reduced ? undefined : "active-tab"
                                    }
                                    transition={slideTransition}
                                    className="absolute inset-0 -z-10 rounded-full bg-primary-container"
                                />
                            )}
                            <tab.icon
                                size={13}
                                strokeWidth={2}
                                aria-hidden="true"
                            />
                            {tab.label}
                        </motion.button>
                    );
                })}
            </div>
        </nav>
    );
}
