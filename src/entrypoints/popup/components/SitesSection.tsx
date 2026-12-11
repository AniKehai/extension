import { strategies } from "@/domains/scraper";
import { ToggleSwitch } from "@/shared/ui/components/ToggleSwitch";
import type { SectionProps } from "./SettingsGroup";
import { Group } from "./SettingsGroup";

export function SitesSection({ status }: SectionProps) {
    return (
        <Group title="Site Controls">
            {strategies.map((strategy) => {
                const key = (strategy as typeof strategy & { key: string }).key;
                const displayName =
                    strategy.displayName ??
                    key
                        .split("-")
                        .map(
                            (part) =>
                                part.charAt(0).toUpperCase() + part.slice(1),
                        )
                        .join(" ");
                const isDisabled = status.disabledSites.includes(key);

                return (
                    <ToggleSwitch
                        key={key}
                        checked={!isDisabled}
                        onChange={() => status.toggleDisabledSite(key)}
                        label={displayName}
                        description={
                            isDisabled
                                ? "Presence paused on this site"
                                : "Presence updates on this site"
                        }
                    />
                );
            })}
        </Group>
    );
}
