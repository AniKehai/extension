import type { ReactNode } from "react";

type PanelVariant = "default" | "low" | "high";
type PanelPadding = "none" | "sm" | "md" | "lg";

interface PanelProps {
    children: ReactNode;
    variant?: PanelVariant;
    padding?: PanelPadding;
    className?: string;
}

const VARIANT_CLASSES: Record<PanelVariant, string> = {
    default: "border-outline-variant bg-surface-container",
    low: "border-outline-variant bg-surface-low",
    high: "border-outline-variant bg-surface-high",
};

const PADDING_CLASSES: Record<PanelPadding, string> = {
    none: "",
    sm: "p-3",
    md: "p-4",
    lg: "p-6",
};

export function Panel({
    children,
    variant = "default",
    padding = "md",
    className = "",
}: PanelProps) {
    return (
        <div
            className={`rounded-2xl border ${VARIANT_CLASSES[variant]} ${PADDING_CLASSES[padding]} ${className}`}
        >
            {children}
        </div>
    );
}
