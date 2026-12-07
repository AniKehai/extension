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
            <div className="flex items-center gap-3">
                <span className="font-display font-bold text-[18px] tracking-[-0.2px] text-on-surface leading-0 whitespace-nowrap">
                    AniKehai
                </span>
                <div className="flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container px-2.25 py-1.75">
                    <div
                        className="bg-outline rounded-full size-1.25"
                        aria-hidden="true"
                    />
                    <span className="font-sans font-semibold text-[11px] tracking-[0.4px] text-on-surface-variant leading-0 whitespace-nowrap">
                        Not Linked
                    </span>
                </div>
            </div>
            <div className="rounded-full border border-outline-variant bg-surface-container px-3">
                <span className="font-mono font-medium text-[10px] text-on-surface-variant leading-0 whitespace-nowrap">
                    {version ? `v${version}` : "—"}
                </span>
            </div>
        </motion.header>
    );
}
