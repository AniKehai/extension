import { MonitorPlay } from "lucide-react";
import { motion } from "motion/react";
import { useMotionPreferences } from "@/ui/components/MotionPreferences";
import { useCardVisible } from "./useCardVisible";

interface IdlePanelProps {
    active: boolean;
}

export function IdlePanel({ active }: IdlePanelProps) {
    const visible = useCardVisible(active);
    const reduce = useMotionPreferences().reduced;
    return (
        <article className="relative flex h-44.5 w-full shrink-0 flex-col items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-container px-4">
            <motion.div
                animate={reduce || !visible ? { y: 0 } : { y: [0, -2, 0] }}
                transition={
                    reduce || !visible
                        ? { duration: 0 }
                        : {
                              duration: 3.6,
                              repeat: Infinity,
                              ease: "easeInOut",
                          }
                }
                className="flex size-12 items-center justify-center rounded-full border border-outline-variant bg-surface-high"
            >
                <MonitorPlay
                    size={22}
                    strokeWidth={1.75}
                    className="text-on-surface-variant"
                    aria-hidden="true"
                />
            </motion.div>

            <div className="flex flex-col items-center gap-1 text-center">
                <p className="font-display font-semibold text-[15px] leading-5 tracking-[-0.1px] text-on-surface whitespace-nowrap">
                    Nothing Playing
                </p>
                <p className="font-sans font-normal text-[12px] leading-4 text-on-surface-variant">
                    Open any supported anime site to start syncing.
                </p>
            </div>

            <div className="absolute top-4 right-4 flex h-5 items-center gap-1 rounded-full border border-outline-variant bg-surface-high px-2.5">
                <span className="size-1.5 shrink-0 rounded-full bg-idle" />
                <span className="font-sans font-semibold text-[11px] leading-none tracking-[0.4px] text-on-surface-variant [text-box:trim-both_cap_alphabetic] whitespace-nowrap">
                    IDLE
                </span>
            </div>
        </article>
    );
}
