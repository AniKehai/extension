import { motion } from "motion/react";
import { browser } from "wxt/browser";

interface BrandLogoProps {
    size?: "sm" | "md" | "lg";
    showVersion?: boolean;
    className?: string;
}

const logoSizeClasses = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-12 w-12",
};

const textSizeClasses = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-xl",
};

export function BrandLogo({
    size = "md",
    showVersion = false,
    className = "",
}: BrandLogoProps) {
    const version = browser.runtime.getManifest().version;

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={logoSizeClasses[size]}
            >
                <img
                    src="/icon/96.png"
                    alt="AniKehai"
                    className="rounded-xl object-cover"
                />
            </motion.div>
            <span
                className={`font-display font-bold text-on-surface ${textSizeClasses[size]}`}
            >
                AniKehai
            </span>
            {showVersion && (
                <span className="text-[10px] font-mono text-on-surface-variant">
                    v{version}
                </span>
            )}
        </div>
    );
}
