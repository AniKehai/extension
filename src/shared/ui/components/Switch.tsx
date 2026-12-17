import { motion } from "motion/react";

interface SwitchProps {
    checked: boolean;
    onChange: (next: boolean) => void;
    label: string;
}

export function Switch({ checked, onChange, label }: SwitchProps) {
    return (
        <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            onClick={() => onChange(!checked)}
            className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
                checked
                    ? "border-primary/60 bg-primary/30"
                    : "border-outline-variant bg-surface-high"
            }`}
        >
            <motion.span
                initial={false}
                animate={{ x: checked ? 18 : 0 }}
                transition={{ type: "spring", stiffness: 540, damping: 32 }}
                className={`absolute top-0.75 left-1 size-4 rounded-full transition-colors duration-150 ${
                    checked ? "bg-primary" : "bg-switch-thumb"
                }`}
            />
        </motion.button>
    );
}
