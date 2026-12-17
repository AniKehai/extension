import type { ReactNode } from "react";

interface SectionHeaderProps {
    eyebrow: string;
    title: string;
    /** Optional trailing element, usually a <Pill />. */
    badge?: ReactNode;
}

export function SectionHeader({ eyebrow, title, badge }: SectionHeaderProps) {
    return (
        <div className="flex w-full items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
                <p className="font-sans text-[11px] font-semibold uppercase leading-3.5 tracking-[0.4px] text-primary">
                    {eyebrow}
                </p>
                <h2 className="font-display text-[18px] font-bold leading-6 tracking-[-0.2px] text-on-surface">
                    {title}
                </h2>
            </div>
            {badge}
        </div>
    );
}
