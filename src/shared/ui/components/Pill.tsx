import type { ReactNode } from "react";

interface PillProps {
    children: ReactNode;
    className?: string;
}

/** Small rounded meta badge (version, period, counts). */
export function Pill({ children, className = "" }: PillProps) {
    return (
        <span
            className={`inline-flex items-center whitespace-nowrap rounded-full border border-outline-variant bg-surface-container px-2.5 py-[3px] font-sans text-[11px] font-medium leading-3.5 text-on-surface-variant ${className}`}
        >
            {children}
        </span>
    );
}
