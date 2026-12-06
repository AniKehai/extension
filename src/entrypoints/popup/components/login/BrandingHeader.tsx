import { motion } from "motion/react";
import { BrandLogo } from "@/shared/ui/components/BrandLogo";

export function BrandingHeader() {
    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex flex-col items-center text-center"
        >
            <BrandLogo size="lg" showVersion={false} className="mb-4" />
            <h1 className="font-display text-display font-semibold text-on-surface">
                Your Anime, Your Presence
            </h1>
            <p className="mt-2 text-body text-on-surface-variant max-w-[320px]">
                Share what you're watching on Discord with beautiful,
                customizable rich presence. Works on all your favorite anime
                sites.
            </p>
        </motion.div>
    );
}
