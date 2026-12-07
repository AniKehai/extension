import { SettingRow } from "./SettingRow";
import { Switch } from "./Switch";

interface ToggleSwitchProps {
    checked: boolean;
    onChange: (next: boolean) => void;
    label: string;
    description?: string;
    icon?: string;
    iconClassName?: string;
}

export function ToggleSwitch({
    checked,
    onChange,
    label,
    description,
    icon,
    iconClassName,
}: ToggleSwitchProps) {
    return (
        <SettingRow
            label={label}
            description={description}
            icon={icon}
            iconClassName={iconClassName}
        >
            <Switch checked={checked} onChange={onChange} label={label} />
        </SettingRow>
    );
}
