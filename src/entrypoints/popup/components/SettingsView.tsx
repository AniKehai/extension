import type { ViewName } from "@/shared/types";
import type { ExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";
import { AccountSection } from "./AccountSection";
import { PresenceSection } from "./PresenceSection";
import { SitesSection } from "./SitesSection";

type SettingsSection = Exclude<ViewName, "home">;

interface SettingsViewProps {
    status: ExtensionStatus;
    section: SettingsSection;
}
export function SettingsView({ status, section }: SettingsViewProps) {
    return (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
            {section === "presence" && <PresenceSection status={status} />}
            {section === "sites" && (
                <SitesSection
                    disabledSites={status.disabledSites}
                    toggleDisabledSite={status.toggleDisabledSite}
                />
            )}
            {section === "account" && <AccountSection status={status} />}
        </div>
    );
}
