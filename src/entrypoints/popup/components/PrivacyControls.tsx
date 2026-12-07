import doNotDisturbIcon from "@/assets/icons/do-not-disturb-on.svg";
import visibilityOffIcon from "@/assets/icons/visibility-off.svg";
import { SectionLabel } from "@/shared/ui/components/SectionLabel";
import { ToggleSwitch } from "@/shared/ui/components/ToggleSwitch";
import type { ExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";

interface PrivacyControlsProps {
    status: ExtensionStatus;
}

export function PrivacyControls({ status }: PrivacyControlsProps) {
    const { privacyEnabled, activityEnabled, togglePrivacy, toggleActivity } =
        status;

    return (
        <section className="flex flex-col gap-2">
            <SectionLabel>Privacy</SectionLabel>
            <ToggleSwitch
                icon={visibilityOffIcon}
                iconClassName="text-primary"
                label="Go Incognito"
                description="Pause presence locally"
                checked={privacyEnabled}
                onChange={togglePrivacy}
            />
            <ToggleSwitch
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
