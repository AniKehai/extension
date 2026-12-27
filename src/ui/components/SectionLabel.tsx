import type { ReactNode } from "react";

interface SectionLabelProps {
    children: ReactNode;
}

export function SectionLabel({ children }: SectionLabelProps) {
    return (
        <p className="font-sans font-semibold text-[11px] leading-3.5 tracking-[0.4px] text-on-surface-variant uppercase">
            {children}
        </p>
    );
}
