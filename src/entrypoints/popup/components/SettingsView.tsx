import { ExternalLink, Link, LogOut } from "lucide-react";
import { motion } from "motion/react";
import { strategies } from "@/domains/scraper";
import { DISCORD_SERVER_URL } from "@/shared/constants";
import type { ViewName } from "@/shared/types";
import { Avatar } from "@/shared/ui/components/Avatar";
import { Panel } from "@/shared/ui/components/Panel";
import { ToggleSwitch } from "@/shared/ui/components/ToggleSwitch";
import { useDiscordUser } from "@/shared/ui/hooks/useDiscordUser";
import type { ExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";

type SettingsSection = Exclude<ViewName, "home">;

interface SettingsViewProps {
    status: ExtensionStatus;
    section: SettingsSection;
}

interface SectionProps {
    status: ExtensionStatus;
}

function PresenceSection({ status }: SectionProps) {
    return (
        <>
            {/* Presence Customization */}
            <div className="flex flex-col gap-2">
                <p className="text-[10px] font-semibold text-on-surface-variant/70 uppercase tracking-wide px-1">
                    Presence Customization
                </p>
                <div className="flex flex-col gap-2">
                    <Panel padding="sm">
                        <ToggleSwitch
                            checked={status.showEpisodeTitle}
                            onChange={status.toggleShowEpisodeTitle}
                            label="Show Episode Title"
                            description="Display episode number and title in presence"
                        />
                    </Panel>
                    <Panel padding="sm">
                        <ToggleSwitch
                            checked={status.showProgressBar}
                            onChange={status.toggleShowProgressBar}
                            label="Show Progress Bar"
                            description="Display timestamps and progress bar on Discord"
                        />
                    </Panel>
                    <Panel padding="sm">
                        <ToggleSwitch
                            checked={status.titleAsActivityName}
                            onChange={status.toggleTitleAsActivityName}
                            label="Anime Title as Activity"
                            description='Show "Watching <Anime Title>" instead of "Watching Anime"'
                        />
                    </Panel>
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <p className="text-[10px] font-semibold text-on-surface-variant/70 uppercase tracking-wide px-1">
                    Advanced
                </p>
                <div className="flex flex-col gap-2">
                    <Panel padding="sm">
                        <div className="flex items-center justify-between gap-4">
                            <div className="min-w-0">
                                <p className="text-[12.5px] font-medium text-on-surface">
                                    Clear Status After
                                </p>
                                <p className="text-[11px] text-on-surface-variant line-clamp-2">
                                    How long before removing your status when
                                    you stop watching
                                </p>
                            </div>
                            <select
                                value={status.resetActivityTimeout}
                                onChange={(e) =>
                                    status.updateResetActivityTimeout(
                                        parseInt(e.target.value, 10),
                                    )
                                }
                                className="w-10 h-6 rounded-lg border border-outline-variant bg-surface-low/50 px-2 text-[12px] font-mono text-on-surface focus:outline-none focus:ring-1 focus:ring-primary/50 appearance-none cursor-pointer py-1 leading-normal"
                            >
                                {[1, 2, 3, 4, 5, 10, 15].map((val) => (
                                    <option key={val} value={val}>
                                        {val}s
                                    </option>
                                ))}
                            </select>
                        </div>
                    </Panel>
                    <Panel padding="sm">
                        <div className="flex items-center justify-between gap-4">
                            <div className="min-w-0">
                                <p className="text-[12.5px] font-medium text-on-surface">
                                    Update Status Every
                                </p>
                                <p className="text-[11px] text-on-surface-variant line-clamp-2">
                                    How often to refresh your episode progress
                                    on Discord
                                </p>
                            </div>
                            <select
                                value={status.checkActivityInterval}
                                onChange={(e) =>
                                    status.updateCheckActivityInterval(
                                        parseInt(e.target.value, 10),
                                    )
                                }
                                className="w-10 h-6 rounded-lg border border-outline-variant bg-surface-low/50 px-2 text-[12px] font-mono text-on-surface focus:outline-none focus:ring-1 focus:ring-primary/50 appearance-none cursor-pointer py-1 leading-normal"
                            >
                                {[1, 2, 3, 4, 5, 10, 15].map((val) => (
                                    <option key={val} value={val}>
                                        {val}s
                                    </option>
                                ))}
                            </select>
                        </div>
                    </Panel>
                </div>
            </div>
        </>
    );
}

function SitesSection({ status }: SectionProps) {
    // Get site strategies for site controls
    const siteStrategies = strategies;

    return (
        <div className="flex flex-col gap-2">
            <p className="text-[10px] font-semibold text-on-surface-variant/70 uppercase tracking-wide px-1">
                Site Controls
            </p>
            <div className="flex flex-col gap-2">
                {siteStrategies.map((strategy) => {
                    const key = (strategy as typeof strategy & { key: string })
                        .key;
                    const displayName =
                        strategy.displayName ??
                        key
                            .split("-")
                            .map(
                                (part) =>
                                    part.charAt(0).toUpperCase() +
                                    part.slice(1),
                            )
                            .join(" ");
                    const isDisabled = status.disabledSites.includes(key);

                    return (
                        <Panel key={key} padding="sm">
                            <ToggleSwitch
                                checked={!isDisabled}
                                onChange={() => status.toggleDisabledSite(key)}
                                label={displayName}
                                description={
                                    isDisabled
                                        ? "Disabled — presence won't update on this site"
                                        : "Enabled — presence will update when watching"
                                }
                            />
                        </Panel>
                    );
                })}
            </div>
        </div>
    );
}

function AccountSection({ status }: SectionProps) {
    const { displayName, user } = useDiscordUser();
    const username = user?.username ?? "";

    return (
        <>
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-outline-variant bg-surface-container px-3.5 py-3">
                <div className="flex items-center gap-3 min-w-0">
                    <Avatar user={user} size="md" />
                    <div className="min-w-0">
                        <p className="text-[12.5px] font-medium text-on-surface truncate">
                            {displayName}
                        </p>
                        <p className="text-[11px] text-on-surface-variant truncate">
                            @{username}
                        </p>
                    </div>
                </div>
                <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={status.logout}
                    className="flex items-center gap-1.5 rounded-xl border border-error/30 bg-error/10 px-3 py-1.5 text-[11px] font-medium text-error transition-colors hover:bg-error/20 shrink-0"
                >
                    <LogOut size={12} />
                    Log out
                </motion.button>
            </div>

            {/* Leaderboard */}
            <div className="flex flex-col gap-2">
                <p className="text-[10px] font-semibold text-on-surface-variant/70 uppercase tracking-wide px-1">
                    Leaderboard
                </p>
                <div className="flex flex-col gap-2">
                    <Panel padding="sm">
                        <ToggleSwitch
                            checked={status.leaderboardOptIn}
                            onChange={status.toggleLeaderboardOptIn}
                            label="Opt into Weekly Leaderboard"
                            description="Share anonymized watch time to compete on the community leaderboard (requires AniKehai Discord server membership)"
                        />
                    </Panel>
                </div>
            </div>

            {/* Diagnostics */}
            <div className="flex flex-col gap-2">
                <p className="text-[10px] font-semibold text-on-surface-variant/70 uppercase tracking-wide px-1">
                    Diagnostics
                </p>
                <div className="flex flex-col gap-2">
                    <Panel padding="sm">
                        <ToggleSwitch
                            checked={status.telemetryEnabled}
                            onChange={status.toggleTelemetryEnabled}
                            label="Anonymous Usage & Crash Diagnostics"
                            description="Send anonymous usage stats and error reports to improve AniKehai (no personal data, no Discord info, no URLs)"
                        />
                    </Panel>
                </div>
            </div>

            <a
                href={DISCORD_SERVER_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-2xl border border-outline-variant bg-surface-container px-3.5 py-2.5 text-[12.5px] font-medium text-on-surface transition-colors hover:border-primary/40"
            >
                <span className="flex items-center gap-2">
                    <Link size={15} className="text-discord" />
                    Join Our Discord Server
                </span>
                <ExternalLink size={13} className="text-on-surface-variant" />
            </a>
        </>
    );
}

export function SettingsView({ status, section }: SettingsViewProps) {
    return (
        <div className="flex-1 min-h-0 flex flex-col gap-3">
            {section === "presence" && <PresenceSection status={status} />}
            {section === "sites" && <SitesSection status={status} />}
            {section === "account" && <AccountSection status={status} />}
        </div>
    );
}
