import { motion } from "motion/react";

export type ConnectionState = "live" | "connecting" | "offline";

interface StatusBadgeProps {
    state: ConnectionState;
}

const stateConfig: Record<ConnectionState, { color: string; label: string }> = {
    live: { color: "bg-success", label: "Connected" },
    connecting: { color: "bg-primary", label: "Connecting" },
    offline: { color: "bg-outline", label: "Disconnected" },
};

export function StatusBadge({ state }: StatusBadgeProps) {
    const config = stateConfig[state];

    return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container px-2.5 py-1 text-[11px] font-medium text-on-surface-variant">
            <motion.span
                className={`relative inline-flex h-1.5 w-1.5 rounded-full ${config.color}`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
            {config.label}
        </span>
    );
}
