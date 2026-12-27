import { ChartNoAxesColumn } from "lucide-react";
import type { ExtensionStatus } from "@/ui/hooks/useExtensionStatus";
import { ToggleSwitch } from "./ToggleSwitch";

interface UsageStatisticsProps {
    status: ExtensionStatus;
}

export function UsageStatistics({ status }: UsageStatisticsProps) {
    return (
        <div className="flex w-full flex-col gap-2">
            <ToggleSwitch
                icon={ChartNoAxesColumn}
                checked={status.telemetryEnabled}
                onChange={status.toggleTelemetryEnabled}
                label="Daily usage statistics"
                description="Send a random installation ID, browser, OS and extension version once a day."
            />
            {!status.isAuthenticated && (
                <p className="text-center text-xs leading-4 text-on-surface-variant">
                    AniKehai uses your Discord access token to sign you in and
                    saves your profile. Discord receives the site name, anime,
                    episode and playback status you share.{" "}
                    <a
                        href="https://anikehai.app/privacy"
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary underline"
                    >
                        Privacy policy
                    </a>
                </p>
            )}
        </div>
    );
}
