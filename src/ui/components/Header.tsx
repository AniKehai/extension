import { motion } from "motion/react";
import { useDiscordUser } from "@/ui/hooks/useDiscordUser";
import { Avatar } from "./Avatar";

type ConnectionState = "live" | "connecting" | "offline";

interface HeaderProps {
    state: ConnectionState;
}

interface StatusConfig {
    label: string;
    dot: string;
}

const STATUS_CONFIG: Record<ConnectionState, StatusConfig> = {
    live: { label: "Synced", dot: "bg-success" },
    connecting: { label: "Connecting", dot: "bg-primary" },
    offline: { label: "Offline", dot: "bg-outline" },
};

export function Header({ state }: HeaderProps) {
    const { user } = useDiscordUser();
    const config = STATUS_CONFIG[state];

    return (
        <header className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <span className="font-display font-bold text-lg leading-6 tracking-[-0.2px] text-on-surface">
                    AniKehai
                </span>
                <div className="flex h-5 items-center gap-1 rounded-full border border-outline-variant bg-surface-container px-2">
                    <span
                        className={`size-1.5 shrink-0 rounded-full ${config.dot}`}
                    />
                    <span className="font-sans font-semibold text-[11px] leading-none tracking-[0.4px] text-on-surface-variant whitespace-nowrap">
                        {config.label}
                    </span>
                </div>
            </div>

            <motion.div
                initial={{ scale: 0, opacity: 0, rotate: -180 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="size-8 shrink-0 overflow-clip rounded-full border border-outline-variant"
            >
                <Avatar user={user} size="fill" className="h-full w-full" />
            </motion.div>
        </header>
    );
}
