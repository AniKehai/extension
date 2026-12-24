import { BarChart, Tv, Zap } from "lucide-react";
import { motion } from "motion/react";
import { strategies } from "@/domains/scraper";
import { FeatureItem } from "./FeatureItem";

const features = [
    {
        icon: <Zap size={15} strokeWidth={2} />,
        title: `Auto-syncs across ${strategies.length} supported anime sites`,
    },
    {
        icon: <Tv size={15} strokeWidth={2} />,
        title: "Live anime title, episode, and progress bar",
    },
    {
        icon: <BarChart size={15} strokeWidth={2} />,
        title: "Optional public ranking by name and watch time",
    },
];

export function FeatureList() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.2 }}
            className="flex flex-col gap-2 w-full"
        >
            {features.map((feature, index) => (
                <FeatureItem
                    key={feature.title}
                    icon={feature.icon}
                    title={feature.title}
                    delay={0.1 + index * 0.08}
                />
            ))}
        </motion.div>
    );
}
