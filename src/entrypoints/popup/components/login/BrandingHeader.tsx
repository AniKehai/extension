import { motion } from "motion/react";
import { getExtensionVersion } from "@/shared/version";

export function BrandingHeader() {
    const version = getExtensionVersion();

    return (
        <motion.header
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex w-full items-center justify-between border-b border-outline-variant pb-3.25"
        >
            <span className="font-display font-bold text-lg leading-6 tracking-[-0.2px] text-on-surface">
                AniKehai
            </span>
            <span className="font-mono text-[11px] text-on-surface-variant">
                {version ? `v${version}` : "—"}
            </span>
        </motion.header>
    );
}
