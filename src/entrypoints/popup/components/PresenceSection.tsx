import { SettingRow } from "@/ui/components/SettingRow";
import { ToggleSwitch } from "@/ui/components/ToggleSwitch";
import type { SectionProps } from "./SettingsGroup";
import { Group } from "./SettingsGroup";

const SECONDS_OPTIONS = [1, 2, 3, 4, 5, 10, 15];

const SELECT_CLASS =
    "h-7 shrink-0 cursor-pointer appearance-none rounded-md border border-outline-variant bg-surface-high px-2.5 text-center font-mono text-[12px] text-on-surface transition-colors hover:border-primary/40 focus:outline-none focus:ring-1 focus:ring-primary/50";

interface SecondsSelectProps {
    label: string;
    value: number;
    onChange: (next: number) => void;
}

function SecondsSelect({ label, value, onChange }: SecondsSelectProps) {
    return (
        <select
            aria-label={label}
            value={value}
            onChange={(e) => onChange(parseInt(e.target.value, 10))}
            className={SELECT_CLASS}
        >
            {SECONDS_OPTIONS.map((val) => (
                <option key={val} value={val}>
                    {val}s
                </option>
            ))}
        </select>
    );
}

export function PresenceSection({ status }: SectionProps) {
    return (
        <>
            <Group title="Presence Customization">
                <ToggleSwitch
                    checked={status.showEpisodeTitle}
                    onChange={status.toggleShowEpisodeTitle}
                    label="Show Episode Title"
                    description="Display episode number and title"
                />
                <ToggleSwitch
                    checked={status.showProgressBar}
                    onChange={status.toggleShowProgressBar}
                    label="Show Progress Bar"
                    description="Display timestamps and progress on Discord"
                />
                <ToggleSwitch
                    checked={status.titleAsActivityName}
                    onChange={status.toggleTitleAsActivityName}
                    label="Anime Title as Activity"
                    description='Show "Watching <Anime Title>"'
                />
            </Group>

            <Group title="Advanced">
                <SettingRow
                    label="Clear Status After"
                    description="Delay after switching away from the anime tab"
                >
                    <SecondsSelect
                        label="Clear status after"
                        value={status.resetActivityTimeout}
                        onChange={status.updateResetActivityTimeout}
                    />
                </SettingRow>
                <SettingRow
                    label="Update Status Every"
                    description="How often progress refreshes"
                >
                    <SecondsSelect
                        label="Update status every"
                        value={status.checkActivityInterval}
                        onChange={status.updateCheckActivityInterval}
                    />
                </SettingRow>
            </Group>
        </>
    );
}
