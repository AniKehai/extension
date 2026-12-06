import type { ReactNode } from "react";

type PanelVariant = "default" | "low" | "high";
type PanelPadding = "none" | "sm" | "md" | "lg";

interface PanelProps {
    children: ReactNode;
    variant?: PanelVariant;
    padding?: PanelPadding;
    className?: string;
}

const variantClasses: Record<PanelVariant, string> = {
    default: "border-outline-variant bg-surface-container",
    low: "border-outline-variant bg-surface-low",
    high: "border-outline-variant bg-surface-high",
};

const paddingClasses: Record<PanelPadding, string> = {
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
            className={`rounded-2xl border ${variantClasses[variant]} ${paddingClasses[padding]} ${className}`}
        >
            {children}
        </div>
    );
}
