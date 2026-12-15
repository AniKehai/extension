import {
    ExternalLink,
    Link,
    LogOut,
    RefreshCw,
    Trophy,
    Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { DISCORD_SERVER_URL } from "@/shared/constants";
import { AlertBanner } from "@/shared/ui/components/AlertBanner";
import { Avatar } from "@/shared/ui/components/Avatar";
import { Panel } from "@/shared/ui/components/Panel";
import { SettingRow } from "@/shared/ui/components/SettingRow";
import { ToggleSwitch } from "@/shared/ui/components/ToggleSwitch";
import { useDiscordUser } from "@/shared/ui/hooks/useDiscordUser";
import { getExtensionVersion } from "@/shared/version";
import { Diagnostics } from "./Diagnostics";
import type { SectionProps } from "./SettingsGroup";
import { Group } from "./SettingsGroup";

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

function MembershipCard({ status }: SectionProps) {
    const [state, setState] = useState<
        "idle" | "checking" | "missing" | "error"
    >("idle");
    const checking = state === "checking";
    async function check() {
        if (checking) return;
        setState("checking");
        try {
            const result = await status.refreshUserStats();
            setState(
                !result ? "error" : result.isGuildMember ? "idle" : "missing",
            );
        } catch {
            setState("error");
        }
    }
    const button =
        "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-sm text-xs font-semibold transition-colors";
    return (
        <section
            aria-labelledby="membership-heading"
            className="rounded-lg border border-primary/25 bg-linear-to-br from-primary/10 to-surface-container p-3.5"
        >
            <div className="flex items-center gap-2">
                <Users aria-hidden size={17} className="text-primary" />
                <h3
                    id="membership-heading"
                    className="text-sm font-semibold text-on-surface"
                >
                    Join the AniKehai community
                </h3>
            </div>
            <p className="mt-1.5 text-xs leading-5 text-on-surface-variant">
                Unlock your watch-time stats and compete on the weekly
                leaderboard. Join with your connected Discord account, then
                check your membership.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
                <a
                    href={status.userStats?.inviteUrl || DISCORD_SERVER_URL}
                    target="_blank"
                    rel="noreferrer"
                    className={`${button} bg-primary text-on-primary hover:bg-primary/90`}
                >
                    Join Discord Server <ExternalLink size={13} aria-hidden />
                </a>
                <button
                    type="button"
                    disabled={checking}
                    onClick={check}
                    className={`${button} border border-outline bg-surface-low text-on-surface hover:border-primary disabled:opacity-70`}
                >
                    <RefreshCw
                        aria-hidden
                        size={13}
                        className={checking ? "motion-safe:animate-spin" : ""}
                    />
                    {checking ? "Checking…" : "Check membership"}
                </button>
            </div>
            <p
                role="status"
                className="mt-2 text-xs leading-4 text-on-surface-variant empty:hidden"
            >
                {state === "missing" &&
                    "We couldn’t find this account in the server yet. Finish joining in Discord, then try again."}
                {state === "error" &&
                    "We couldn’t verify membership. Wait 30 seconds and try again."}
            </p>
        </section>
    );
}

export function AccountSection({ status }: SectionProps) {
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
                <MembershipCard status={status} />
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
                                status.watchSeconds("daily"),
                            )}
                        />
                        <StatRow
                            label="This Week"
                            value={formatWatchTime(
                                status.watchSeconds("weekly"),
                            )}
                        />
                        <StatRow
                            label="This Month"
                            value={formatWatchTime(
                                status.watchSeconds("monthly"),
                            )}
                        />
                        <StatRow
                            label="All Time"
                            value={formatWatchTime(
                                status.watchSeconds("allTime"),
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

            <Diagnostics status={status} />
            <Group title="Usage statistics">
                <ToggleSwitch
                    checked={status.telemetryEnabled}
                    onChange={status.toggleTelemetryEnabled}
                    label="Daily Usage Statistics"
                    description="One daily ping with an installation ID, browser, OS and extension version."
                />
            </Group>

            {(!userStats || userStats.isGuildMember) && (
                <a
                    href={DISCORD_SERVER_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-md border border-outline-variant bg-surface-container px-3 py-2 font-sans font-semibold text-[13px] text-on-surface transition-colors hover:border-primary/40"
                >
                    <span className="flex items-center gap-3">
                        <Link size={15} className="text-discord" />
                        {userStats?.isGuildMember
                            ? "Open Discord Server"
                            : "Join Our Discord Server"}
                    </span>
                    <ExternalLink
                        size={13}
                        className="text-on-surface-variant"
                    />
                </a>
            )}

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
