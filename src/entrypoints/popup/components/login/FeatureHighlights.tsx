import { motion } from "motion/react";

interface Feature {
    icon: React.ReactNode;
    title: string;
    description: string;
}

const features: Feature[] = [
    {
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-6 w-6"
                aria-hidden="true"
            >
                <path d="M21 12V7H5V21H17" />
                <path d="M21 3L9 15" />
                <path d="M15 3H21V9" />
            </svg>
        ),
        title: "Auto-Detect & Sync",
        description:
            "Instantly detects what you're watching on 14+ supported sites and syncs to Discord.",
    },
    {
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-6 w-6"
                aria-hidden="true"
            >
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <path d="M8 21h8" />
                <path d="M12 17v4" />
            </svg>
        ),
        title: "Customize Your Presence",
        description:
            "Show episode titles, progress bars, custom covers, or go incognito — your call.",
    },
    {
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-6 w-6"
                aria-hidden="true"
            >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
        ),
        title: "Privacy First",
        description:
            "No tracking, no accounts required. Your watch data never leaves your browser.",
    },
];

export function FeatureHighlights() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.1 }}
            className="grid gap-3"
            style={{ gridTemplateColumns: "repeat(3, 1fr)" }}
        >
            {features.map((feature, index) => (
                <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.3,
                        ease: "easeOut",
                        delay: 0.1 + index * 0.08,
                    }}
                    className="group relative rounded-xl border border-outline-variant bg-surface-low/50 p-4 text-center transition-all duration-normal hover:border-primary/40 hover:bg-surface-container/50"
                >
                    <div className="flex justify-center mb-3 text-primary group-hover:scale-110 transition-transform duration-normal">
                        {feature.icon}
                    </div>
                    <h3 className="font-semibold text-body-lg text-on-surface mb-1">
                        {feature.title}
                    </h3>
                    <p className="text-body-sm text-on-surface-variant leading-snug">
                        {feature.description}
                    </p>
                </motion.div>
            ))}
        </motion.div>
    );
}
