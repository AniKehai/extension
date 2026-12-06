import { motion } from "motion/react";

export function HeroSection() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.1 }}
            className="flex flex-col items-center gap-1 w-full"
        >
            <div className="relative shrink-0 size-16">
                <img
                    src="/wxt.svg"
                    alt="anikehai logo"
                    className="h-full w-full flex items-center justify-center"
                    aria-hidden="true"
                />
            </div>
            <h1 className="font-display font-bold text-[22px] tracking-[-0.3px] text-on-surface leading-7 text-center">
                Connect Discord
            </h1>
            <p className="font-sans font-normal text-[13px] text-on-surface-variant leading-4.5 text-center whitespace-nowrap">
                Broadcast what you're watching as Rich Presence.
            </p>
        </motion.div>
    );
}
