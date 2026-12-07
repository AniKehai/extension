import doNotDisturbIcon from "@/assets/icons/do-not-disturb-on.svg";
import visibilityOffIcon from "@/assets/icons/visibility-off.svg";
import { MaskIcon } from "@/shared/ui/components/MaskIcon";
import { SectionLabel } from "@/shared/ui/components/SectionLabel";
import type { ExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";

interface ToggleRowProps {
    icon: string;
    iconClassName: string;
    label: string;
    description: string;
    checked: boolean;
    onChange: (next: boolean) => void;
}

function ToggleRow({
    icon,
    iconClassName,
    label,
    description,
    checked,
    onChange,
}: ToggleRowProps) {
    return (
        <div className="flex items-center justify-between rounded-md border border-outline-variant bg-surface-container px-3 py-2">
            <div className="flex items-center gap-3">
                <MaskIcon src={icon} box={15} className={iconClassName} />
                <div className="flex flex-col">
                    <p className="font-sans font-semibold text-[13px] leading-4.5 text-on-surface whitespace-nowrap">
                        {label}
                    </p>
                    <p className="font-sans font-normal text-[12px] leading-4 text-on-surface-variant whitespace-nowrap">
                        {description}
                    </p>
                </div>
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={label}
                onClick={() => onChange(!checked)}
                className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${
                    checked
                        ? "border-primary/60 bg-primary/30"
                        : "border-outline-variant bg-surface-high"
                }`}
            >
                <span
                    className={`absolute top-0.75 size-4 rounded-full transition-all duration-150 ${
                        checked
                            ? "left-5.5 bg-primary"
                            : "left-1 bg-switch-thumb"
                    }`}
                />
            </button>
        </div>
    );
}

interface PrivacyControlsProps {
    status: ExtensionStatus;
}

export function PrivacyControls({ status }: PrivacyControlsProps) {
    const { privacyEnabled, activityEnabled, togglePrivacy, toggleActivity } =
        status;

    return (
        <section className="flex flex-col gap-2">
            <SectionLabel>Privacy</SectionLabel>
            <ToggleRow
                icon={visibilityOffIcon}
                iconClassName="text-primary"
                label="Go Incognito"
                description="Pause presence locally"
                checked={privacyEnabled}
                onChange={togglePrivacy}
            />
            <ToggleRow
                icon={doNotDisturbIcon}
                iconClassName="text-on-surface-variant"
                label="Hide Activity"
                description="Appear offline on Discord"
                checked={!activityEnabled}
                onChange={(hidden) => toggleActivity(!hidden)}
            />
        </section>
    );
}
