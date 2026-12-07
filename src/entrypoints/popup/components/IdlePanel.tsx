import { Ghost } from "lucide-react";
import { browser } from "wxt/browser";
import { strategies } from "@/domains/scraper";
import type { ExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";

type ConnectionState = "live" | "connecting" | "offline";

const connectionConfig: Record<
    ConnectionState,
    { label: string; dot: string }
> = {
    live: { label: "Connected", dot: "bg-success" },
    connecting: { label: "Connecting", dot: "bg-primary" },
    offline: { label: "Disconnected", dot: "bg-outline" },
};

interface IdlePanelProps {
    status: ExtensionStatus;
}

export function IdlePanel({ status }: IdlePanelProps) {
    const connectionState: ConnectionState = !status.isAuthenticated
        ? "offline"
        : status.isGatewayReady
          ? "live"
          : "connecting";
    const config = connectionConfig[connectionState];
    const siteCount = strategies.length;

    const version = browser.runtime.getManifest().version;

    return (
        <div className="flex w-full shrink-0 flex-col items-center gap-3 rounded-lg border border-outline-variant bg-surface-low p-4">
            <div className="flex items-center justify-center">
                <Ghost
                    size={26}
                    strokeWidth={1.5}
                    className="text-on-surface-variant"
                    aria-hidden="true"
                />
            </div>

            <div className="flex flex-col items-center gap-1">
                <p className="font-sans font-semibold text-[13px] text-on-surface">
                    Nothing's playing
                </p>
                <p className="max-w-68.75 text-[11px] leading-snug text-on-surface-variant text-center">
                    Open an episode on a supported site and it'll show up here.
                </p>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-outline-variant bg-surface-high px-3 py-1">
                <span
                    className={`relative inline-flex h-3 w-3 rounded-full ${config.dot}`}
                />
                <span className="font-sans font-semibold text-[11px] tracking-[0.4px] text-on-surface-variant whitespace-nowrap">
                    IDLE
                </span>
            </div>

            <div className="flex items-center gap-2 text-[10.5px] text-on-surface-variant/70">
                <span
                    className={`relative inline-flex h-1.5 w-1.5 rounded-full ${config.dot}`}
                />
                <span className="font-mono text-[10.5px]">{config.label}</span>
                <span className="text-on-surface-variant/50">·</span>
                <span>{siteCount} supported sites</span>
                <span className="text-on-surface-variant/50">·</span>
                <span>v{version}</span>
            </div>
        </div>
    );
}
