import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface SettingRowProps {
    label: string;
    description?: string;
    /** Optional leading Lucide icon. */
    icon?: LucideIcon;
    /** `text-*` token class that colours the leading icon. */
    iconClassName?: string;
    /** Trailing control, e.g. a switch or a select. */
    children: ReactNode;
}

export function SettingRow({
    label,
    description,
    icon: Icon,
    iconClassName = "text-on-surface-variant",
    children,
}: SettingRowProps) {
    return (
        <div className="flex items-center justify-between gap-3 rounded-md border border-outline-variant bg-surface-container px-3 py-2">
            <div className="flex min-w-0 items-center gap-3">
                {Icon && (
                    <Icon
                        size={15}
                        className={`shrink-0 ${iconClassName}`}
                        aria-hidden="true"
                    />
                )}
                <div className="flex min-w-0 flex-col">
                    <p className="font-sans font-semibold text-[13px] leading-4.5 text-on-surface">
                        {label}
                    </p>
                    {description && (
                        <p className="font-sans font-normal text-[12px] leading-4 text-on-surface-variant">
                            {description}
                        </p>
                    )}
                </div>
            </div>
            {children}
        </div>
    );
}
