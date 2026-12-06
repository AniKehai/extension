import { AnimatePresence, motion } from "motion/react";
import { InkDivider } from "@/shared/ui/components/decor/InkDivider";
import { Header } from "@/shared/ui/components/Header";
import { ToggleSwitch } from "@/shared/ui/components/ToggleSwitch";
import type { ExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";
import { IdlePanel } from "./IdlePanel";
import { NowPlayingCard } from "./NowPlayingCard";
import { SettingsView } from "./SettingsView";

interface AppShellProps {
    status: ExtensionStatus;
}

export function AppShell({ status }: AppShellProps) {
    const connectionState = !status.isAuthenticated
        ? "offline"
        : status.isGatewayReady
          ? "live"
          : "connecting";

    return (
        <div className="flex h-full flex-col bg-surface">
            <Header
                state={connectionState}
                view={status.view}
                onToggleSettings={() =>
                    status.setView(
                        status.view === "settings" ? "home" : "settings",
                    )
                }
            />

            <div className="px-5">
                <InkDivider />
            </div>

            <div className="flex-1 min-h-0 px-5 overflow-y-auto overflow-x-hidden">
                <AnimatePresence mode="wait" initial={false}>
                    {status.view === "home" ? (
                        <motion.div
                            key="home"
                            initial={{ opacity: 0, x: -16 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -16 }}
                            transition={{ duration: 0.22, ease: "easeOut" }}
                            className="flex flex-col pt-2"
                        >
                            {status.currentAnime ? (
                                <NowPlayingCard anime={status.currentAnime} />
                            ) : (
                                <IdlePanel />
                            )}
                            <div className="mt-4 flex flex-col gap-3">
                                <div className="rounded-2xl border border-outline-variant bg-surface-container px-3.5">
                                    <ToggleSwitch
                                        checked={status.privacyEnabled}
                                        onChange={status.togglePrivacy}
                                        label="Go Incognito"
                                        description="Barrier of Darkness: Deploy"
                                    />
                                </div>
                                <div className="rounded-2xl border border-outline-variant bg-surface-container px-3.5">
                                    <ToggleSwitch
                                        checked={!status.activityEnabled}
                                        onChange={(enabled) =>
                                            status.toggleActivity(!enabled)
                                        }
                                        label="Hide Activity"
                                        description="Severing my presence..."
                                    />
                                </div>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="settings"
                            initial={{ opacity: 0, x: 16 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 16 }}
                            transition={{ duration: 0.22, ease: "easeOut" }}
                            className="flex flex-col"
                        >
                            <SettingsView status={status} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="shrink-0 px-5 py-4 text-center text-[10.5px] text-on-surface-variant/70">
                AniKehai · v{browser.runtime.getManifest().version}
            </div>
        </div>
    );
}
