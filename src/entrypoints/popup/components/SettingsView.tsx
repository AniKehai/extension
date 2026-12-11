import { AlertCircle, ExternalLink, Link, LogOut, Trophy } from "lucide-react";
import { motion } from "motion/react";
import { strategies } from "@/domains/scraper";
import { DISCORD_SERVER_URL } from "@/shared/constants";
import type { ViewName } from "@/shared/types";
import { AlertBanner } from "@/shared/ui/components/AlertBanner";
import { Avatar } from "@/shared/ui/components/Avatar";
import { Panel } from "@/shared/ui/components/Panel";
import { SectionLabel } from "@/shared/ui/components/SectionLabel";
import { SettingRow } from "@/shared/ui/components/SettingRow";
import { ToggleSwitch } from "@/shared/ui/components/ToggleSwitch";
import { useDiscordUser } from "@/shared/ui/hooks/useDiscordUser";
import type { ExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";
import { getExtensionVersion } from "@/shared/version";

type SettingsSection = Exclude<ViewName, "home">;

interface SettingsViewProps {
    status: ExtensionStatus;
    section: SettingsSection;
}

interface SectionProps {
    status: ExtensionStatus;
}

const SECONDS_OPTIONS = [1, 2, 3, 4, 5, 10, 15];

const SELECT_CLASS =
    "h-7 shrink-0 cursor-pointer appearance-none rounded-md border border-outline-variant bg-surface-high px-2.5 text-center font-mono text-[12px] text-on-surface transition-colors hover:border-primary/40 focus:outline-none focus:ring-1 focus:ring-primary/50";

function Group({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section className="flex flex-col gap-2">
            <SectionLabel>{title}</SectionLabel>
            {children}
        </section>
    );
}

function SecondsSelect({
    label,
    value,
    onChange,
}: {
    label: string;
    value: number;
    onChange: (next: number) => void;
}) {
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

function PresenceSection({ status }: SectionProps) {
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

function SitesSection({ status }: SectionProps) {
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

function formatWatchTime(seconds: number): string {
    const totalMinutes = Math.floor(Math.max(0, seconds) / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function StatRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-center justify-between text-sm">
            <span className="text-on-surface-variant">{label}</span>
            <span className="font-mono font-semibold text-on-surface">
                {value}
            </span>
        </div>
    );
}

function AccountSection({ status }: SectionProps) {
    const { displayName, user } = useDiscordUser();
    const username = user?.username ?? "";
    const version = getExtensionVersion();
    const userStats = status.userStats;

    return (
        <>
            <div className="flex items-center justify-between gap-3 rounded-lg border border-outline-variant bg-surface-container px-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                    <Avatar user={user} size="md" />
                    <div className="min-w-0">
                        <p className="truncate font-sans font-semibold text-[13px] leading-4.5 text-on-surface">
                            {displayName}
                        </p>
                        <p className="truncate font-sans text-[12px] leading-4 text-on-surface-variant">
                            @{username}
                        </p>
                    </div>
                </div>
                <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={status.logout}
                    className="flex shrink-0 items-center gap-1.5 rounded-md border border-error/30 bg-error/10 px-3 py-1.5 font-sans font-semibold text-[11px] text-error transition-colors hover:bg-error/20"
                >
                    <LogOut size={12} />
                    Log out
                </motion.button>
            </div>

            {status.error && (
                <AlertBanner
                    variant="error"
                    title="Error"
                    description={status.error}
                    onDismiss={() => status.setError?.(null)}
                />
            )}

            {userStats && !userStats.isGuildMember && (
                <AlertBanner
                    variant="info"
                    title="Discord Server Membership Required"
                    description={
                        <>
                            <p className="text-body">
                                To view your watch-time stats and participate in
                                the leaderboard, you must be a member of the
                                AniKehai Discord server.
                            </p>
                            <a
                                href={userStats.inviteUrl ?? DISCORD_SERVER_URL}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                            >
                                <AlertCircle size={14} />
                                Join Discord Server
                            </a>
                        </>
                    }
                />
            )}

            {userStats?.stats && (
                <Group title="Your Stats">
                    <Panel variant="default" className="space-y-2">
                        <div className="flex items-center gap-2 text-sm font-semibold text-on-surface">
                            <Trophy size={15} className="text-amber" />
                            <span>Leaderboard Rank</span>
                        </div>
                        <StatRow
                            label="Daily Rank"
                            value={
                                userStats.stats.daily.rank
                                    ? `#${userStats.stats.daily.rank}`
                                    : "—"
                            }
                        />
                        <StatRow
                            label="Weekly Rank"
                            value={
                                userStats.stats.weekly.rank
                                    ? `#${userStats.stats.weekly.rank}`
                                    : "—"
                            }
                        />
                        <StatRow
                            label="Monthly Rank"
                            value={
                                userStats.stats.monthly.rank
                                    ? `#${userStats.stats.monthly.rank}`
                                    : "—"
                            }
                        />
                        <StatRow
                            label="All Time Rank"
                            value={
                                userStats.stats.allTime.rank
                                    ? `#${userStats.stats.allTime.rank}`
                                    : "—"
                            }
                        />
                        <div className="border-t border-outline-variant pt-2" />
                        <div className="flex items-center gap-2 text-sm font-semibold text-on-surface">
                            <span>Watch Time</span>
                        </div>
                        <StatRow
                            label="Today"
                            value={formatWatchTime(
                                userStats.stats.daily.watchSeconds,
                            )}
                        />
                        <StatRow
                            label="This Week"
                            value={formatWatchTime(
                                userStats.stats.weekly.watchSeconds,
                            )}
                        />
                        <StatRow
                            label="This Month"
                            value={formatWatchTime(
                                userStats.stats.monthly.watchSeconds,
                            )}
                        />
                        <StatRow
                            label="All Time"
                            value={formatWatchTime(
                                userStats.stats.allTime.watchSeconds,
                            )}
                        />
                    </Panel>
                </Group>
            )}

            <Group title="Leaderboard">
                <ToggleSwitch
                    checked={status.leaderboardOptIn}
                    onChange={status.toggleLeaderboardOptIn}
                    label="Weekly Leaderboard"
                    description="Share anonymized watch time (needs Discord server membership)"
                />
            </Group>

            <Group title="Diagnostics">
                <ToggleSwitch
                    checked={status.telemetryEnabled}
                    onChange={status.toggleTelemetryEnabled}
                    label="Usage & Crash Diagnostics"
                    description="Anonymous stats and errors. No personal data, Discord info or URLs"
                />
            </Group>

            <a
                href={DISCORD_SERVER_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-md border border-outline-variant bg-surface-container px-3 py-2 font-sans font-semibold text-[13px] text-on-surface transition-colors hover:border-primary/40"
            >
                <span className="flex items-center gap-3">
                    <Link size={15} className="text-discord" />
                    Join Our Discord Server
                </span>
                <ExternalLink size={13} className="text-on-surface-variant" />
            </a>

            <Group title="About">
                <SettingRow label="AniKehai" description="Version">
                    <span className="rounded-full border border-outline-variant bg-surface-high px-2.5 py-0.5 font-mono text-[11px] text-on-surface-variant">
                        {version ? `v${version}` : "—"}
                    </span>
                </SettingRow>
            </Group>
        </>
    );
}

export function SettingsView({ status, section }: SettingsViewProps) {
    return (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
            {section === "presence" && <PresenceSection status={status} />}
            {section === "sites" && <SitesSection status={status} />}
            {section === "account" && <AccountSection status={status} />}
        </div>
    );
}
