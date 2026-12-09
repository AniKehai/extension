import {
    Check,
    ExternalLink,
    Link as LinkIcon,
    MessagesSquare,
    User,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { fetchLeaderboard } from "@/domains/leaderboard";
import { strategies } from "@/domains/scraper";
import type { LeaderboardEntry, LeaderboardPeriod } from "@/shared/api";
import { DISCORD_SERVER_URL } from "@/shared/constants";
import { leaderboard as leaderboardStorage } from "@/shared/storage";
import { PageShell } from "@/shared/ui/components/PageShell";
import { Panel } from "@/shared/ui/components/Panel";
import { Pill } from "@/shared/ui/components/Pill";
import { SectionHeader } from "@/shared/ui/components/SectionHeader";
import { useDiscordUser } from "@/shared/ui/hooks/useDiscordUser";
import { useExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";

const SUPPORTED_SITES = strategies.map((site) => {
    const domain = (site.domains[0] ?? "").replace(/^www\./, "");
    return {
        name: site.displayName ?? domain,
        domain,
        href: `https://${domain}`,
    };
});

const LEADERBOARD_SIZE = 10;
const PERIODS: LeaderboardPeriod[] = ["daily", "weekly", "monthly", "all_time"];

function useLeaderboard(period: LeaderboardPeriod) {
    const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let alive = true;

        // Show cached data immediately, then refresh.
        leaderboardStorage
            .getValue()
            .then((cached) => {
                if (alive && cached?.period === period && cached.entries) {
                    setEntries(cached.entries.slice(0, LEADERBOARD_SIZE));
                    setLoading(false);
                }
            })
            .catch(() => {});

        fetchLeaderboard({ period, limit: LEADERBOARD_SIZE })
            .then((res) => {
                if (!alive) return;
                if (res) setEntries(res.entries.slice(0, LEADERBOARD_SIZE));
                setLoading(false);
            })
            .catch(() => alive && setLoading(false));

        return () => {
            alive = false;
        };
    }, [period]);

    return { entries, loading };
}

function getInitials(entry: LeaderboardEntry): string {
    const source = (entry.globalName || entry.username).trim();
    const parts = source.split(/\s+/).filter(Boolean);
    const first = parts[0];
    const second = parts[1];
    const letters =
        first && second ? `${first[0]}${second[0]}` : source.slice(0, 2);
    return letters.toUpperCase();
}

function AccountSetup() {
    const status = useExtensionStatus();
    const { avatarUrl, displayName } = useDiscordUser();
    const connected = status.isAuthenticated;

    return (
        <Panel padding="lg" className="flex w-full flex-col items-center gap-4">
            <div className="flex flex-col items-center gap-1 text-center">
                <p className="font-sans text-[11px] font-semibold uppercase leading-3.5 tracking-[0.4px] text-primary">
                    Account Setup
                </p>
                <h1 className="font-display text-[28px] font-bold leading-8.5 tracking-[-0.7px] text-on-surface">
                    Connect your Discord
                </h1>
                <p className="max-w-md font-sans text-[13px] leading-4.5 text-on-surface-variant">
                    Link your Discord account to broadcast your anime activity
                    and appear on the community leaderboard.
                </p>
            </div>

            {/* Connector visual */}
            <div className="flex items-center justify-center gap-4 py-2">
                <div className="relative size-16">
                    <div
                        aria-hidden="true"
                        className="absolute inset-1 rounded-full bg-primary/20 blur-lg"
                    />
                    <img
                        src="/icon/96.png"
                        alt="AniKehai"
                        className="relative size-full rounded-2xl object-cover"
                    />
                </div>

                <div className="flex items-center gap-2" aria-hidden="true">
                    <div className="h-0.5 w-12 rounded-full bg-outline-variant" />
                    <div className="flex size-10 items-center justify-center rounded-full border border-outline-variant bg-surface-high">
                        <LinkIcon
                            size={15}
                            className="text-on-surface-variant"
                        />
                    </div>
                    <div className="h-0.5 w-12 rounded-full bg-outline-variant" />
                </div>

                {connected && avatarUrl ? (
                    <img
                        src={avatarUrl}
                        alt={displayName}
                        className="size-16 rounded-full border border-outline-variant object-cover"
                    />
                ) : (
                    <div className="flex size-16 items-center justify-center rounded-full border border-dashed border-outline bg-surface-high">
                        <User
                            size={28}
                            className="text-on-surface-variant"
                            aria-hidden="true"
                        />
                    </div>
                )}
            </div>

            {connected ? (
                <div className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-high px-6 py-2.5">
                    <Check
                        size={15}
                        className="text-success"
                        aria-hidden="true"
                    />
                    <span className="font-sans text-[13px] font-semibold leading-4.5 text-on-surface">
                        Connected as {displayName}
                    </span>
                </div>
            ) : (
                <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => void status.login()}
                    disabled={status.isAuthLoading}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-discord px-6 py-2.5 text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <LinkIcon size={15} aria-hidden="true" />
                    <span className="font-sans text-[13px] font-semibold leading-4.5">
                        {status.isAuthLoading
                            ? "Connecting…"
                            : "Connect with Discord"}
                    </span>
                </motion.button>
            )}

            {status.error && !connected && (
                <p
                    role="alert"
                    className="font-sans text-[12px] leading-4 text-error"
                >
                    {status.error}
                </p>
            )}
        </Panel>
    );
}

function LeaderboardRow({
    entry,
    first,
}: {
    entry: LeaderboardEntry;
    first: boolean;
}) {
    const top3 = entry.rank <= 3;
    const minutes = Math.floor(entry.watchSeconds / 60);
    const avatar = entry.avatarHash
        ? `https://cdn.discordapp.com/avatars/${entry.discordId}/${entry.avatarHash}.png?size=64`
        : null;

    return (
        <li
            className={`flex items-center justify-between gap-3 px-4 py-3 ${
                first ? "" : "border-t border-outline-variant"
            }`}
        >
            <div className="flex min-w-0 items-center gap-3">
                <span
                    className={`w-7 shrink-0 font-sans font-semibold ${
                        top3
                            ? "text-[13px] leading-4.5 text-primary"
                            : "text-[11px] leading-3.5 tracking-[0.4px] text-on-surface-variant"
                    }`}
                >
                    #{entry.rank}
                </span>

                <div
                    className={`flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full ${
                        entry.rank === 1
                            ? "border border-primary/60 p-px"
                            : "border border-outline-variant bg-surface-high"
                    }`}
                >
                    {avatar ? (
                        <img
                            src={avatar}
                            alt=""
                            className="size-full rounded-full object-cover"
                        />
                    ) : (
                        <span className="font-sans text-[11px] font-medium leading-3.5 text-on-surface-variant">
                            {getInitials(entry)}
                        </span>
                    )}
                </div>

                <div className="flex min-w-0 flex-col">
                    <span className="truncate font-sans text-[13px] font-semibold leading-4.5 text-on-surface">
                        {entry.globalName || entry.username}
                    </span>
                    <span className="truncate font-sans text-[12px] leading-4 text-on-surface-variant">
                        @{entry.username}
                    </span>
                </div>
            </div>

            <div className="flex shrink-0 items-baseline gap-1">
                <span
                    className={`font-display text-[18px] font-bold leading-6 tracking-[-0.2px] ${
                        top3 ? "text-primary" : "text-on-surface"
                    }`}
                >
                    {minutes.toLocaleString("en-US")}
                </span>
                <span className="font-sans text-[12px] leading-4 text-on-surface-variant">
                    min
                </span>
            </div>
        </li>
    );
}

function Leaderboard() {
    const [period, setPeriod] = useState<LeaderboardPeriod>("weekly");
    const { entries, loading } = useLeaderboard(period);
    const sorted = [...entries].sort((a, b) => a.rank - b.rank);

    const periodLabels: Record<LeaderboardPeriod, string> = {
        daily: "Daily",
        weekly: "Weekly",
        monthly: "Monthly",
        all_time: "All Time",
    };

    const periodBadge: Record<LeaderboardPeriod, string> = {
        daily: "Today",
        weekly: "This Week",
        monthly: "This Month",
        all_time: "All Time",
    };

    return (
        <section className="flex w-full flex-col gap-3">
            <SectionHeader
                eyebrow="Community"
                title="Top Watchers"
                badge={<Pill>{periodBadge[period]} · Minutes</Pill>}
            />
            <div className="flex gap-2 overflow-x-auto pb-2">
                {PERIODS.map((p) => (
                    <button
                        key={p}
                        type="button"
                        onClick={() => setPeriod(p)}
                        className={`shrink-0 rounded-full border px-4 py-1.5 font-sans text-[11px] font-medium leading-3.5 transition-colors ${
                            period === p
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-outline-variant text-on-surface-variant hover:border-primary/40"
                        }`}
                    >
                        {periodLabels[p]}
                    </button>
                ))}
            </div>
            <div className="w-full overflow-hidden rounded-2xl border border-outline-variant bg-surface-container">
                {sorted.length > 0 ? (
                    <ol>
                        {sorted.map((entry, i) => (
                            <LeaderboardRow
                                key={entry.discordId}
                                entry={entry}
                                first={i === 0}
                            />
                        ))}
                    </ol>
                ) : (
                    <p className="px-4 py-8 text-center font-sans text-[13px] leading-4.5 text-on-surface-variant">
                        {loading
                            ? "Loading leaderboard…"
                            : "No leaderboard data yet. Check back soon."}
                    </p>
                )}
            </div>
        </section>
    );
}

function JoinDiscord() {
    return (
        <Panel
            padding="lg"
            className="flex w-full flex-wrap items-center justify-between gap-4"
        >
            <div className="flex items-center gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-discord/40 bg-discord/15">
                    <MessagesSquare
                        size={15}
                        className="text-discord"
                        aria-hidden="true"
                    />
                </div>
                <div className="flex flex-col">
                    <h2 className="font-display text-[15px] font-semibold leading-5 tracking-[-0.1px] text-on-surface">
                        Join the community
                    </h2>
                    <p className="font-sans text-[13px] leading-4.5 text-on-surface-variant">
                        Get updates, share feedback, and chat with other
                        AniKehai users.
                    </p>
                </div>
            </div>
            <a
                href={DISCORD_SERVER_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-discord px-6 py-2.5 text-white transition-opacity hover:opacity-90"
            >
                <ExternalLink size={15} aria-hidden="true" />
                <span className="font-sans text-[13px] font-semibold leading-4.5">
                    Join Discord Server
                </span>
            </a>
        </Panel>
    );
}

function SupportedSites() {
    return (
        <section className="flex w-full flex-col gap-3">
            <SectionHeader
                eyebrow="Compatibility"
                title="Supported Sites"
                badge={<Pill>{SUPPORTED_SITES.length} sites</Pill>}
            />
            <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                {SUPPORTED_SITES.map((site) => (
                    <a
                        key={site.domain}
                        href={site.href}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-13 items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container px-3 py-2 transition-colors hover:border-primary/40"
                    >
                        <div className="flex min-w-0 flex-col">
                            <span className="truncate font-sans text-[13px] font-semibold leading-4.5 text-on-surface">
                                {site.name}
                            </span>
                            <span className="truncate font-sans text-[12px] leading-4 text-primary">
                                {site.domain}
                            </span>
                        </div>
                        <ExternalLink
                            size={13}
                            className="shrink-0 text-on-surface-variant"
                            aria-hidden="true"
                        />
                    </a>
                ))}
            </div>
        </section>
    );
}

export default function App() {
    return (
        <PageShell active="welcome">
            <AccountSetup />
            <Leaderboard />
            <JoinDiscord />
            <SupportedSites />
        </PageShell>
    );
}
