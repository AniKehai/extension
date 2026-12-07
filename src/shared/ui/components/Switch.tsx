interface SwitchProps {
    checked: boolean;
    onChange: (next: boolean) => void;
    label: string;
}

export function Switch({ checked, onChange, label }: SwitchProps) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            onClick={() => onChange(!checked)}
            className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
                checked
                    ? "border-primary/60 bg-primary/30"
                    : "border-outline-variant bg-surface-high"
            }`}
        >
            <span
                className={`absolute top-[3px] size-4 rounded-full transition-all duration-150 ${
                    checked
                        ? "left-[22px] bg-primary"
                        : "left-1 bg-switch-thumb"
                }`}
            />
        </button>
    );
}
