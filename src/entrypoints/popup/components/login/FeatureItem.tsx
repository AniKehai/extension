import { motion } from "motion/react";
import type { ReactNode } from "react";

interface FeatureItemProps {
    icon: ReactNode;
    title: string;
    delay?: number;
}

export function FeatureItem({ icon, title, delay = 0 }: FeatureItemProps) {
    return (
        <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, ease: "easeOut", delay }}
            className="flex w-full items-center gap-3 rounded-[12px] border border-outline-variant bg-surface-container p-3.25"
        >
            <div className="shrink-0 size-3.75 text-primary">{icon}</div>
            <p className="font-sans font-normal text-[12px] text-on-surface leading-4 whitespace-nowrap">
                {title}
            </p>
        </motion.div>
    );
}
