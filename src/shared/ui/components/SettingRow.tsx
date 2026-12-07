import type { ReactNode } from "react";
import { MaskIcon } from "./MaskIcon";

interface SettingRowProps {
    label: string;
    description?: string;
    /** Optional leading icon asset (rendered through `MaskIcon`). */
    icon?: string;
    /** `text-*` token class that colours the leading icon. */
    iconClassName?: string;
    /** Trailing control, e.g. a switch or a select. */
    children: ReactNode;
}

export function SettingRow({
    label,
    description,
    icon,
    iconClassName = "text-on-surface-variant",
    children,
}: SettingRowProps) {
    return (
        <div className="flex items-center justify-between gap-3 rounded-md border border-outline-variant bg-surface-container px-3 py-2">
            <div className="flex min-w-0 items-center gap-3">
                {icon && (
                    <MaskIcon src={icon} box={15} className={iconClassName} />
                )}
                <div className="flex min-w-0 flex-col">
                    <p className="font-sans font-semibold text-[13px] leading-[18px] text-on-surface">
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
