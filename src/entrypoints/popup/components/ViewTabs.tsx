import tabAccountIcon from "@/assets/icons/tab-account.svg";
import tabNowIcon from "@/assets/icons/tab-now.svg";
import tabPresenceIcon from "@/assets/icons/tab-presence.svg";
import tabSitesIcon from "@/assets/icons/tab-sites.svg";
import type { ViewName } from "@/shared/types";
import { MaskIcon } from "@/shared/ui/components/MaskIcon";

interface TabConfig {
    view: ViewName;
    label: string;
    icon: string;
    /** Intrinsic (viewBox) size of the exported SVG. */
    glyph: number;
    /** Painted size of the glyph, used to centre it in the 13px box. */
    ink: number;
}

const tabs: TabConfig[] = [
    { view: "home", label: "Now", icon: tabNowIcon, glyph: 11, ink: 10.83 },
    {
        view: "presence",
        label: "Presence",
        icon: tabPresenceIcon,
        glyph: 10,
        ink: 9.75,
    },
    {
        view: "sites",
        label: "Sites",
        icon: tabSitesIcon,
        glyph: 11,
        ink: 10.83,
    },
    {
        view: "account",
        label: "Account",
        icon: tabAccountIcon,
        glyph: 9,
        ink: 8.67,
    },
];

interface ViewTabsProps {
    view: ViewName;
    onChange: (view: ViewName) => void;
}

export function ViewTabs({ view, onChange }: ViewTabsProps) {
    return (
        <nav aria-label="Extension views">
            <div
                role="tablist"
                className="flex items-start gap-1 rounded-full border border-outline-variant bg-surface-container p-1"
            >
                {tabs.map((tab) => {
                    const active = tab.view === view;

                    return (
                        <button
                            key={tab.view}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => onChange(tab.view)}
                            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 font-sans font-semibold text-[11px] leading-3.5 tracking-[0.4px] whitespace-nowrap transition-colors ${
                                active
                                    ? "bg-primary-container text-on-primary-container"
                                    : "text-on-surface-variant hover:text-on-surface"
                            }`}
                        >
                            <MaskIcon
                                src={tab.icon}
                                box={13}
                                glyph={tab.glyph}
                                ink={tab.ink}
                            />
                            {tab.label}
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}
