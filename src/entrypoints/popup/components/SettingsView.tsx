import { ExternalLink, Link, LogOut, Plus, Trash2, User } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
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

            {/* Custom Mirror Domains */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] font-semibold text-muted/70 uppercase tracking-wide px-1">
                        Custom Mirror Domains
                    </p>
                    {Object.keys(status.customDomains).length > 0 && (
                        <span className="text-[10px] font-medium text-cyan bg-cyan/10 px-2 py-0.5 rounded-full">
                            {Object.keys(status.customDomains).length}
                        </span>
                    )}
                </div>
                <div className="flex flex-col gap-2">
                    {/* Added Mirrors List */}
                    {Object.keys(status.customDomains).length === 0 ? (
                        <div className="rounded-2xl border border-white/10 bg-panel-2/60 px-3 py-4 text-center">
                            <p className="text-[12.5px] text-muted">
                                No custom mirrors added yet
                            </p>
                            <p className="text-[11px] text-muted/70 mt-1">
                                Add a mirror domain below to extend support
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2">
                            <p className="text-[10px] font-semibold text-muted/70 uppercase tracking-wide px-1">
                                Added Mirrors
                            </p>
                            <AnimatePresence>
                                {Object.entries(status.customDomains).map(
                                    ([domain, siteKey]) => {
                                        const strategy = siteStrategies.find(
                                            (s) =>
                                                (
                                                    s as typeof s & {
                                                        key: string;
                                                    }
                                                ).key === siteKey,
                                        );
                                        const displayName = strategy
                                            ? (strategy.displayName ??
                                              siteKey
                                                  .split("-")
                                                  .map(
                                                      (part) =>
                                                          part
                                                              .charAt(0)
                                                              .toUpperCase() +
                                                          part.slice(1),
                                                  )
                                                  .join(" "))
                                            : siteKey;

                                        const normalizedDomain = domain
                                            .toLowerCase()
                                            .replace(/^https?:\/\//, "")
                                            .replace(/^www\./, "")
                                            .replace(/\/.*$/, "");
                                        const isRemoving =
                                            status.removingDomain ===
                                            normalizedDomain;
                                        const removeError = isRemoving
                                            ? status.removeError
                                            : null;

                                        return (
                                            <motion.div
                                                key={domain}
                                                initial={{ opacity: 0, x: -16 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -16 }}
                                                transition={{
                                                    duration: 0.22,
                                                    ease: "easeOut",
                                                }}
                                            >
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-panel-2/60 px-3 py-2.5">
                                                        <div className="flex items-center gap-2 min-w-0 flex-1">
                                                            <span className="text-[12.5px] font-mono text-cyan truncate">
                                                                {domain}
                                                            </span>
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded-lg border border-white/10 bg-panel/50 text-[11px] text-muted shrink-0">
                                                                {displayName}
                                                            </span>
                                                        </div>
                                                        <motion.button
                                                            type="button"
                                                            whileTap={{
                                                                scale: 0.95,
                                                            }}
                                                            onClick={() =>
                                                                status.removeCustomDomain(
                                                                    domain,
                                                                )
                                                            }
                                                            disabled={
                                                                isRemoving
                                                            }
                                                            className="flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-[11px] font-medium text-red-500 transition-colors hover:bg-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                                                            aria-label={`Remove ${domain}`}
                                                        >
                                                            <Trash2 size={12} />
                                                            Remove
                                                        </motion.button>
                                                    </div>
                                                    {removeError && (
                                                        <div className="flex items-center gap-1.5 px-1 text-[11px] text-red-500">
                                                            <span className="shrink-0">
                                                                ⚠
                                                            </span>
                                                            {removeError}
                                                        </div>
                                                    )}
                                                </div>
                                            </motion.div>
                                        );
                                    },
                                )}
                            </AnimatePresence>
                        </div>
                    )}
                    <CustomDomainForm
                        siteStrategies={siteStrategies}
                        onAdd={status.addCustomDomain}
                        existingDomains={status.customDomains}
                    />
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

interface CustomDomainFormProps {
    siteStrategies: (typeof strategies)[number][];
    onAdd: (domain: string, siteKey: string) => Promise<void>;
    existingDomains: Record<string, string>;
}

function CustomDomainForm({
    siteStrategies,
    onAdd,
    existingDomains,
}: CustomDomainFormProps) {
    const [domain, setDomain] = useState("");
    const [siteKey, setSiteKey] = useState("");
    const [isAdding, setIsAdding] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Normalize domain input (strip protocol, www, paths)
    const normalizeDomain = (input: string): string => {
        return input
            .toLowerCase()
            .replace(/^https?:\/\//, "")
            .replace(/^www\./, "")
            .replace(/\/.*$/, "");
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!domain.trim() || !siteKey) return;

        const normalizedDomain = normalizeDomain(domain.trim());

        // Basic domain validation
        const domainRegex =
            /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;
        if (!domainRegex.test(normalizedDomain)) {
            setError("Please enter a valid domain (e.g., myanime.example.com)");
            return;
        }

        // Duplicate check: normalized domain already exists
        const existingNormalized = Object.keys(existingDomains).map((d) =>
            d
                .toLowerCase()
                .replace(/^https?:\/\//, "")
                .replace(/^www\./, "")
                .replace(/\/.*$/, ""),
        );
        if (existingNormalized.includes(normalizedDomain)) {
            setError("This domain is already added");
            return;
        }

        setIsAdding(true);
        setError(null);
        try {
            await onAdd(normalizedDomain, siteKey);
            setDomain("");
            setSiteKey("");
        } catch (_err) {
            setError("Failed to add custom domain. Check permissions.");
        } finally {
            setIsAdding(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-panel-2/60 px-3 py-2"
        >
            <div className="flex items-center gap-2">
                <input
                    type="text"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    placeholder="custom.domain.com"
                    className="min-w-0 flex-1 h-8 rounded-lg border border-white/10 bg-panel/50 px-3 text-[12px] font-mono text-ink placeholder:text-muted/50 focus:outline-none focus:ring-1 focus:ring-cyan/50"
                    disabled={isAdding}
                />
                <select
                    value={siteKey}
                    onChange={(e) => setSiteKey(e.target.value)}
                    className="min-w-0 flex-1 h-8 rounded-lg border border-white/10 bg-panel/50 px-3 text-[12px] text-ink focus:outline-none focus:ring-1 focus:ring-cyan/50 appearance-none cursor-pointer"
                    disabled={isAdding}
                >
                    <option value="">Select</option>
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
                        return (
                            <option key={key} value={key}>
                                {displayName}
                            </option>
                        );
                    })}
                </select>
                <motion.button
                    type="submit"
                    whileTap={{ scale: 0.95 }}
                    disabled={isAdding || !domain.trim() || !siteKey}
                    className="h-8 w-8 flex items-center justify-center rounded-lg border border-cyan/60 bg-cyan/20 text-cyan transition-colors hover:bg-cyan/30 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                    aria-label="Add custom domain"
                >
                    <Plus size={16} />
                </motion.button>
            </div>
            {error && (
                <p className="text-[11px] text-red-500 flex items-center gap-1.5">
                    <span className="shrink-0">⚠</span>
                    {error}
                </p>
            )}
        </form>
    );
}
