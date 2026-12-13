import { AnimatePresence, motion } from "motion/react";
import { Header } from "@/shared/ui/components/Header";
import type { ExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";
import { IdlePanel } from "./IdlePanel";
import { NowPlayingCard } from "./NowPlayingCard";
import { PrivacyControls } from "./PrivacyControls";
import { SettingsView } from "./SettingsView";
import { ViewTabs } from "./ViewTabs";
import { WatchTimeSummary } from "./WatchTimeSummary";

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
        <div className="flex h-full flex-col gap-3 bg-surface px-6 py-4">
            <div className="flex shrink-0 flex-col gap-2 border-b border-outline-variant pb-3">
                <Header state={connectionState} />
                <ViewTabs view={status.view} onChange={status.setView} />
            </div>

            <div className="-mx-6 -mb-4 flex min-h-0 flex-1 flex-col overflow-clip">
                <AnimatePresence mode="wait" initial={false}>
                    {status.view === "home" ? (
                        <motion.div
                            key="home"
                            initial={{ opacity: 0, x: -16 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -16 }}
                            transition={{ duration: 0.22, ease: "easeOut" }}
                            className="mx-6 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-4"
                        >
                            {status.currentAnime ? (
                                <NowPlayingCard
                                    key={status.currentAnime.coverUrl}
                                    anime={status.currentAnime}
                                />
                            ) : (
                                <IdlePanel />
                            )}
                            <PrivacyControls status={status} />
                            <WatchTimeSummary
                                sync={status.sync}
                                todaySeconds={status.watchSeconds("daily")}
                                weekSeconds={status.watchSeconds("weekly")}
                            />
                        </motion.div>
                    ) : (
                        <motion.div
                            key={status.view}
                            initial={{ opacity: 0, x: 16 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 16 }}
                            transition={{ duration: 0.22, ease: "easeOut" }}
                            className={`min-h-0 flex-1 overflow-x-hidden overflow-y-auto pr-4 pl-6 ${
                                status.view === "sites" ||
                                status.view === "account"
                                    ? "scroll-pb-10 pb-10 mask-[linear-gradient(to_bottom,black_calc(100%-2rem),transparent_calc(100%-0.5rem))]"
                                    : "pb-4"
                            }`}
                        >
                            <SettingsView
                                status={status}
                                section={status.view}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
