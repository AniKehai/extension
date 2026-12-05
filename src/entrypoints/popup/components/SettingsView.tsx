import { ExternalLink, Link, LogOut, User } from "lucide-react";
import { motion } from "motion/react";
import { strategies } from "@/domains/scraper";
import { DISCORD_SERVER_URL } from "@/shared/constants";
import { useDiscordUser } from "@/shared/ui/hooks/useDiscordUser";
import type { ExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";
import { ToggleSwitch } from "./ToggleSwitch";

interface SettingsViewProps {
    status: ExtensionStatus;
}

export function SettingsView({ status }: SettingsViewProps) {
    const { avatarUrl, displayName, user } = useDiscordUser();
    const initials = displayName
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
    const username = user?.username ?? "";

    // Get site strategies for site controls
    const siteStrategies = strategies;

    return (
        <div className="flex-1 min-h-0 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-panel-2/60 px-3.5 py-3">
                <div className="flex items-center gap-3 min-w-0">
                    {avatarUrl ? (
                        <img
                            src={avatarUrl}
                            alt={`${displayName}'s avatar`}
                            className="h-10 w-10 rounded-full ring-2 ring-white/10 object-cover shrink-0"
                        />
                    ) : (
                        <div
                            role="img"
                            aria-label={`${displayName}'s profile`}
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-cyan-500/20 to-purple-500/20 ring-2 ring-white/10 text-cyan shrink-0"
                        >
                            {initials ? (
                                <span className="text-base font-semibold">
                                    {initials}
                                </span>
                            ) : (
                                <User size={20} strokeWidth={2} />
                            )}
                        </div>
                    )}
                    <div className="min-w-0">
                        <p className="text-[12.5px] font-medium text-ink truncate">
                            {displayName}
                        </p>
                        <p className="text-[11px] text-muted truncate">
                            @{username}
                        </p>
                    </div>
                </div>
                <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={status.logout}
                    className="flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-[11px] font-medium text-red-500 transition-colors hover:bg-red-500/20 shrink-0"
                >
                    <LogOut size={12} />
                    Log out
                </motion.button>
            </div>

            {/* Presence Customization */}
            <div className="flex flex-col gap-2">
                <p className="text-[10px] font-semibold text-muted/70 uppercase tracking-wide px-1">
                    Presence Customization
                </p>
                <div className="flex flex-col gap-2">
                    <div className="rounded-2xl border border-white/10 bg-panel-2/60 px-3 py-2">
                        <ToggleSwitch
                            checked={status.showEpisodeTitle}
                            onChange={status.toggleShowEpisodeTitle}
                            label="Show Episode Title"
                            description="Display episode number and title in presence"
                        />
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-panel-2/60 px-3 py-2">
                        <ToggleSwitch
                            checked={status.showProgressBar}
                            onChange={status.toggleShowProgressBar}
                            label="Show Progress Bar"
                            description="Display timestamps and progress bar on Discord"
                        />
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-panel-2/60 px-3 py-2">
                        <ToggleSwitch
                            checked={status.titleAsActivityName}
                            onChange={status.toggleTitleAsActivityName}
                            label="Anime Title as Activity"
                            description='Show "Watching <Anime Title>" instead of "Watching Anime"'
                        />
                    </div>
                </div>
            </div>

            {/* Site Controls */}
            <div className="flex flex-col gap-2">
                <p className="text-[10px] font-semibold text-muted/70 uppercase tracking-wide px-1">
                    Site Controls
                </p>
                <div className="flex flex-col gap-2">
                    {siteStrategies.map((strategy) => {
                        const key = (
                            strategy as typeof strategy & { key: string }
                        ).key;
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
                            <div
                                key={key}
                                className="rounded-2xl border border-white/10 bg-panel-2/60 px-3 py-2"
                            >
                                <ToggleSwitch
                                    checked={!isDisabled}
                                    onChange={() =>
                                        status.toggleDisabledSite(key)
                                    }
                                    label={displayName}
                                    description={
                                        isDisabled
                                            ? "Disabled — presence won't update on this site"
                                            : "Enabled — presence will update when watching"
                                    }
                                />
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Leaderboard */}
            <div className="flex flex-col gap-2">
                <p className="text-[10px] font-semibold text-muted/70 uppercase tracking-wide px-1">
                    Leaderboard
                </p>
                <div className="flex flex-col gap-2">
                    <div className="rounded-2xl border border-white/10 bg-panel-2/60 px-3 py-2">
                        <ToggleSwitch
                            checked={status.leaderboardOptIn}
                            onChange={status.toggleLeaderboardOptIn}
                            label="Opt into Weekly Leaderboard"
                            description="Share anonymized watch time to compete on the community leaderboard (requires AniKehai Discord server membership)"
                        />
                    </div>
                </div>
            </div>

            {/* Diagnostics */}
            <div className="flex flex-col gap-2">
                <p className="text-[10px] font-semibold text-muted/70 uppercase tracking-wide px-1">
                    Diagnostics
                </p>
                <div className="flex flex-col gap-2">
                    <div className="rounded-2xl border border-white/10 bg-panel-2/60 px-3 py-2">
                        <ToggleSwitch
                            checked={status.telemetryEnabled}
                            onChange={status.toggleTelemetryEnabled}
                            label="Anonymous Usage & Crash Diagnostics"
                            description="Send anonymous usage stats and error reports to improve AniKehai (no personal data, no Discord info, no URLs)"
                        />
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <p className="text-[10px] font-semibold text-muted/70 uppercase tracking-wide px-1">
                    Advanced
                </p>
                <div className="flex flex-col gap-2">
                    <div className="rounded-2xl border border-white/10 bg-panel-2/60 px-3 py-2">
                        <div className="flex items-center justify-between gap-4">
                            <div className="min-w-0">
                                <p className="text-[12.5px] font-medium text-ink">
                                    Clear Status After
                                </p>
                                <p className="text-[11px] text-muted line-clamp-2">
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
                                className="w-10 h-6 rounded-lg border border-white/10 bg-panel/50 px-2 text-[12px] font-mono text-ink focus:outline-none focus:ring-1 focus:ring-cyan/50 appearance-none cursor-pointer py-1 leading-normal"
                            >
                                {[1, 2, 3, 4, 5, 10, 15].map((val) => (
                                    <option key={val} value={val}>
                                        {val}s
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-panel-2/60 px-3 py-2">
                        <div className="flex items-center justify-between gap-4">
                            <div className="min-w-0">
                                <p className="text-[12.5px] font-medium text-ink">
                                    Update Status Every
                                </p>
                                <p className="text-[11px] text-muted line-clamp-2">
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
                                className="w-10 h-6 rounded-lg border border-white/10 bg-panel/50 px-2 text-[12px] font-mono text-ink focus:outline-none focus:ring-1 focus:ring-cyan/50 appearance-none cursor-pointer py-1 leading-normal"
                            >
                                {[1, 2, 3, 4, 5, 10, 15].map((val) => (
                                    <option key={val} value={val}>
                                        {val}s
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            <a
                href={DISCORD_SERVER_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-panel-2/60 px-3.5 py-2.5 text-[12.5px] font-medium text-ink transition-colors hover:border-dusk/40"
            >
                <span className="flex items-center gap-2">
                    <Link size={15} className="text-dusk" />
                    Join Our Discord Server
                </span>
                <ExternalLink size={13} className="text-muted" />
            </a>
        </div>
    );
}
