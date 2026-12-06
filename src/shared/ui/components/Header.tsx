import { Settings } from "lucide-react";
import { motion } from "motion/react";
import type { ViewName } from "@/shared/types";
import { useDiscordUser } from "../hooks/useDiscordUser";
import { Avatar } from "./Avatar";
import { type ConnectionState, StatusBadge } from "./StatusBadge";

interface HeaderProps {
    state: ConnectionState;
    view: ViewName;
    onToggleSettings: () => void;
    showSettings?: boolean;
}

export function Header({
    state,
    view,
    onToggleSettings,
    showSettings = true,
}: HeaderProps) {
    const { user } = useDiscordUser();

    return (
        <header className="flex items-center justify-between px-5 pt-4 pb-3">
            <div className="flex items-baseline gap-2">
                <span className="font-display font-bold text-lg text-on-surface">
                    AniKehai
                </span>
            </div>

            <div className="flex items-center gap-3">
                {state === "connecting" && <StatusBadge state="connecting" />}
                {showSettings && (
                    <motion.button
                        type="button"
                        aria-label={
                            view === "settings"
                                ? "Back to now playing"
                                : "Open settings"
                        }
                        onClick={onToggleSettings}
                        whileTap={{ scale: 0.9, rotate: 45 }}
                        className="grid h-8 w-8 place-items-center rounded-full border border-outline-variant bg-surface-low text-on-surface-variant transition-colors hover:text-on-surface"
                    >
                        <Settings
                            size={16}
                            strokeWidth={2}
                            className={
                                view === "settings" ? "text-primary" : undefined
                            }
                        />
                    </motion.button>
                )}
                <motion.div
                    initial={{ scale: 0, opacity: 0, rotate: -180 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    <Avatar user={user} size="md" />
                </motion.div>
            </div>
        </header>
    );
}
