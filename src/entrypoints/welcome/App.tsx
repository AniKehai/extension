import { motion } from "motion/react";
import { BrandLogo } from "@/shared/ui/components/BrandLogo";
import { PageShell } from "@/shared/ui/components/PageShell";
import { Panel } from "@/shared/ui/components/Panel";
import { StatusBadge } from "@/shared/ui/components/StatusBadge";
import { ToggleSwitch } from "@/shared/ui/components/ToggleSwitch";
import { useDiscordUser } from "@/shared/ui/hooks/useDiscordUser";
import { useExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";

export default function App() {
    const status = useExtensionStatus();
    const { user } = useDiscordUser();

    const connectionState = !status.isAuthenticated
        ? "offline"
        : status.isGatewayReady
          ? "live"
          : "connecting";

    return (
        <PageShell>
            <div className="flex flex-col items-center gap-8 text-center">
                {/* Hero Section */}
                <div className="flex flex-col items-center gap-4">
                    <BrandLogo size="lg" showVersion />
                    <h1 className="font-display text-3xl font-bold text-on-surface">
                        Welcome to AniKehai
                    </h1>
                    <p className="max-w-md text-lg text-on-surface-variant">
                        Broadcast what you're watching on anime sites directly
                        to your Discord profile. Privacy-first, open source, and
                        built for the community.
                    </p>
                </div>

                {/* Discord Connection Status */}
                <Panel variant="default" className="w-full max-w-md">
                    <div className="flex flex-col items-center gap-4">
                        <h2 className="font-display text-xl font-semibold text-on-surface">
                            Discord Connection
                        </h2>

                        <div className="w-full flex items-center justify-center gap-3">
                            <StatusBadge state={connectionState} />
                        </div>

                        {!status.isAuthenticated ? (
                            <motion.button
                                type="button"
                                whileTap={{ scale: 0.97 }}
                                onClick={status.login}
                                disabled={status.isAuthLoading}
                                className="w-full flex items-center justify-center gap-2 rounded-xl bg-discord px-4 py-3 text-lg font-semibold text-white transition-opacity disabled:opacity-60"
                            >
                                {status.isAuthLoading
                                    ? "Connecting…"
                                    : "Link with Discord"}
                            </motion.button>
                        ) : (
                            <div className="w-full flex flex-col items-center gap-2 text-on-surface-variant text-sm">
                                <p>
                                    Connected as{" "}
                                    <strong>
                                        {user?.global_name ?? user?.username}
                                    </strong>
                                </p>
                                <p>
                                    Gateway:{" "}
                                    {status.isGatewayReady
                                        ? "Ready"
                                        : "Connecting…"}
                                </p>
                            </div>
                        )}
                    </div>
                </Panel>

                {/* Privacy & Activity Toggles */}
                <Panel variant="default" className="w-full max-w-md">
                    <h2 className="font-display text-xl font-semibold text-on-surface mb-4">
                        Privacy & Activity
                    </h2>
                    <div className="flex flex-col gap-3">
                        <ToggleSwitch
                            checked={status.privacyEnabled}
                            onChange={status.togglePrivacy}
                            label="Go Incognito"
                            description="Hide your current anime from Discord presence"
                        />
                        <ToggleSwitch
                            checked={!status.activityEnabled}
                            onChange={(enabled) =>
                                status.toggleActivity(!enabled)
                            }
                            label="Hide Activity"
                            description="Completely disable presence updates"
                        />
                    </div>
                </Panel>

                {/* CTA */}
                <div className="w-full max-w-md text-center">
                    <a
                        href="https://discord.gg/anikehai"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-outline-variant bg-surface-container px-5 py-3 text-base font-medium text-on-surface transition-colors hover:border-primary/40"
                    >
                        <svg
                            className="h-5 w-5 text-discord"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.083.083 0 0 0 .031.057 19.9 19.9 0 0 0 5.994 4.733.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-.541c.373-.272.77-.466 1.178-.536.077-.012.144-.036.213-.036.07 0 .136.024.194.036.408.07.805.264 1.178.536a14.37 14.37 0 0 0 1.226.541.077.077 0 0 0 .084.028c1.634-.67 3.203-1.557 4.658-2.687a.066.066 0 0 0 .031-.056c.396-4.415-.548-8.94-3.604-13.604a.061.061 0 0 0-.032-.027zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.166 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418z" />
                        </svg>
                        Join Our Discord Community
                    </a>
                    <p className="mt-3 text-sm text-on-surface-variant">
                        Get support, request features, and see what others are
                        watching.
                    </p>
                </div>
            </div>
        </PageShell>
    );
}
