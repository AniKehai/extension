import { Check, Link as LinkIcon, User } from "lucide-react";
import { motion } from "motion/react";
import { Panel } from "@/shared/ui/components/Panel";
import { PendingSignIn } from "@/shared/ui/components/PendingSignIn";
import { UsageStatistics } from "@/shared/ui/components/UsageStatistics";
import { useDiscordUser } from "@/shared/ui/hooks/useDiscordUser";
import { useExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";

export function AccountSetup() {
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
                    Show anime activity on Discord. Public rankings share your
                    Discord profile and watch time. They’re off for new
                    accounts. Manage them in Account.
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

            {!connected && (
                <div className="w-full max-w-md">
                    <UsageStatistics status={status} />
                </div>
            )}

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
            ) : status.cancelLogin ? (
                <PendingSignIn onCancel={status.cancelLogin} />
            ) : (
                <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => void status.login()}
                    disabled={status.isAuthLoading || status.isBootstrapping}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-discord px-6 py-2.5 text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <LinkIcon size={15} aria-hidden="true" />
                    <span className="font-sans text-[13px] font-semibold leading-4.5">
                        {status.isBootstrapping
                            ? "Checking account…"
                            : status.isAuthLoading
                              ? "Connecting…"
                              : status.statusUnavailable
                                ? "Retry account check"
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
