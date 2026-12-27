import { BarChart, Link, Tv, Zap } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { getExtensionVersion } from "@/lib/version";
import { STRATEGIES } from "@/scraper";
import { Button } from "@/ui/components/Button";
import { PendingSignIn } from "@/ui/components/PendingSignIn";
import { UsageStatistics } from "@/ui/components/UsageStatistics";
import type { ExtensionStatus } from "@/ui/hooks/useExtensionStatus";

interface LoginScreenProps {
    status: ExtensionStatus;
}

export function LoginScreen({ status }: LoginScreenProps) {
    const { error, login, isAuthLoading } = status;
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="flex h-full w-full flex-col bg-surface px-6 py-4"
        >
            <BrandingHeader />
            <div
                className={`flex min-h-0 flex-1 flex-col items-center justify-center-safe overflow-y-auto py-3 *:shrink-0 ${error || status.cancelLogin ? "gap-2" : "gap-4"}`}
            >
                <HeroSection />
                <FeatureList />
                <UsageStatistics status={status} />
                {error && (
                    <p
                        role="alert"
                        className="text-center text-xs leading-4 text-error"
                    >
                        {error}
                    </p>
                )}
                {status.cancelLogin ? (
                    <PendingSignIn onCancel={status.cancelLogin} />
                ) : (
                    <AuthActionFooter
                        onConnect={login}
                        isConnecting={isAuthLoading}
                        retryStatus={status.statusUnavailable}
                    />
                )}
            </div>
        </motion.div>
    );
}

function BrandingHeader() {
    const version = getExtensionVersion();

    return (
        <motion.header
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex w-full items-center justify-between border-b border-outline-variant pb-3.25"
        >
            <span className="font-display font-bold text-lg leading-6 tracking-[-0.2px] text-on-surface">
                AniKehai
            </span>
            <span className="font-mono text-[11px] text-on-surface-variant">
                {version ? `v${version}` : "—"}
            </span>
        </motion.header>
    );
}

function HeroSection() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.1 }}
            className="flex flex-col items-center gap-1 w-full"
        >
            <div className="relative shrink-0 size-16">
                <img
                    src="/wxt.svg"
                    alt="anikehai logo"
                    className="h-full w-full flex items-center justify-center"
                    aria-hidden="true"
                />
            </div>
            <h1 className="font-display font-bold text-[22px] tracking-[-0.3px] text-on-surface leading-7 text-center">
                Connect Discord
            </h1>
            <p className="font-sans font-normal text-[13px] text-on-surface-variant leading-4.5 text-center whitespace-nowrap">
                Broadcast what you're watching as Rich Presence.
            </p>
        </motion.div>
    );
}

const FEATURES = [
    {
        icon: <Zap size={15} strokeWidth={2} />,
        title: `Auto-syncs across ${STRATEGIES.length} supported anime sites`,
    },
    {
        icon: <Tv size={15} strokeWidth={2} />,
        title: "Live anime title, episode, and progress bar",
    },
    {
        icon: <BarChart size={15} strokeWidth={2} />,
        title: "Optional public ranking by name and watch time",
    },
];

function FeatureList() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.2 }}
            className="flex flex-col gap-2 w-full"
        >
            {FEATURES.map((feature, index) => (
                <FeatureItem
                    key={feature.title}
                    icon={feature.icon}
                    title={feature.title}
                    delay={0.1 + index * 0.08}
                />
            ))}
        </motion.div>
    );
}

interface FeatureItemProps {
    icon: ReactNode;
    title: string;
    delay?: number;
}

function FeatureItem({ icon, title, delay = 0 }: FeatureItemProps) {
    return (
        <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, ease: "easeOut", delay }}
            className="flex w-full items-center gap-3 rounded-[12px] border border-outline-variant bg-surface-container p-3.25"
        >
            <div className="shrink-0 size-3.75 text-primary">{icon}</div>
            <p className="font-sans font-normal text-[12px] text-on-surface leading-4">
                {title}
            </p>
        </motion.div>
    );
}

interface AuthActionFooterProps {
    onConnect: () => void;
    isConnecting: boolean;
    retryStatus: boolean;
}

function AuthActionFooter({
    onConnect,
    isConnecting,
    retryStatus,
}: AuthActionFooterProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.3 }}
            className="flex w-full items-center justify-center"
        >
            <Button
                variant="discord"
                size="lg"
                onClick={onConnect}
                disabled={isConnecting}
                isLoading={isConnecting}
                loadingText="Connecting…"
                leadingIcon={
                    <Link size={15} strokeWidth={2} className="text-white" />
                }
                className="w-full shrink-0 px-4 py-3 text-[13px] text-white"
            >
                {retryStatus ? "Retry account check" : "Link with Discord"}
            </Button>
        </motion.div>
    );
}
