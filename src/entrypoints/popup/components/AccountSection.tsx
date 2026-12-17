import {
    ChartNoAxesColumn,
    ExternalLink,
    Gauge,
    LogOut,
    MessagesSquare,
    RefreshCw,
    Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { DISCORD_SERVER_URL } from "@/shared/constants";
import { AlertBanner } from "@/shared/ui/components/AlertBanner";
import { Avatar } from "@/shared/ui/components/Avatar";
import { useMotionPreferences } from "@/shared/ui/components/MotionPreferences";
import { ToggleSwitch } from "@/shared/ui/components/ToggleSwitch";
import { useDiscordUser } from "@/shared/ui/hooks/useDiscordUser";
import { getExtensionVersion } from "@/shared/version";
import { AccountLeaderboard } from "./AccountLeaderboard";
import { Diagnostics } from "./Diagnostics";
import type { SectionProps } from "./SettingsGroup";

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
    const { displayName, user, isLoading } = useDiscordUser();
    const username = user?.username ?? "";
    const motionPrefs = useMotionPreferences();
    const version = getExtensionVersion();
    const userStats = status.userStats;

    return (
        <>
            <section
                aria-label="Discord account"
                className="flex items-center gap-3 rounded-xl border border-outline-variant bg-linear-to-r from-primary/10 to-surface-container p-3.5"
            >
                <Avatar user={user} size="lg" className="shrink-0" />
                <div className="min-w-0 flex-1">
                    <h2 className="truncate font-display text-base font-bold text-on-surface">
                        {isLoading && !user ? "Loading profile…" : displayName}
                    </h2>
                    {username && (
                        <p className="truncate text-xs text-on-surface-variant">
                            @{username}
                        </p>
                    )}
                </div>
                <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={status.logout}
                    className="flex shrink-0 items-center gap-1.5 rounded-lg border border-outline-variant px-2.5 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:border-error/40 hover:bg-error/10 hover:text-error"
                >
                    <LogOut size={14} aria-hidden />
                    Log out
                </motion.button>
            </section>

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

            <AccountLeaderboard status={status} />

            <div className="flex flex-col gap-2">
                <ToggleSwitch
                    icon={ChartNoAxesColumn}
                    checked={status.telemetryEnabled}
                    onChange={status.toggleTelemetryEnabled}
                    label="Daily usage statistics"
                    description="Send your installation ID, browser, OS and extension version once a day."
                />
                <ToggleSwitch
                    icon={Gauge}
                    label="Reduce motion"
                    description={
                        motionPrefs.system
                            ? "Your device already reduces motion."
                            : "Skip animations and transitions to reduce device load."
                    }
                    checked={motionPrefs.enabled}
                    onChange={motionPrefs.update}
                />
                {motionPrefs.error && (
                    <p role="alert" className="text-xs text-error">
                        {motionPrefs.error}
                    </p>
                )}
                <Diagnostics status={status} />
            </div>

            <footer className="flex items-center justify-between gap-2 text-xs text-on-surface-variant">
                {(!userStats || userStats.isGuildMember) && (
                    <a
                        href={DISCORD_SERVER_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 py-1 font-semibold text-primary hover:underline"
                    >
                        <MessagesSquare size={15} aria-hidden />
                        {userStats?.isGuildMember
                            ? "Open Discord server"
                            : "Join Discord server"}
                        <ExternalLink size={12} aria-hidden />
                    </a>
                )}
                <span className="ml-auto">
                    AniKehai {version && `v${version}`}
                </span>
            </footer>
        </>
    );
}
