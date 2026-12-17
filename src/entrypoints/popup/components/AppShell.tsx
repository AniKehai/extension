import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useState } from "react";
import { Header } from "@/shared/ui/components/Header";
import type { ExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";
import { IdlePanel } from "./IdlePanel";
import { NowPlayingCard } from "./NowPlayingCard";
import { PrivacyControls } from "./PrivacyControls";
import { SettingsView } from "./SettingsView";
import { slideTransition, tabs, ViewTabs } from "./ViewTabs";
import { WatchTimeSummary } from "./WatchTimeSummary";

interface AppShellProps {
    status: ExtensionStatus;
}

const slides = {
    enter: (direction: number) => ({ x: `${direction * 100}%` }),
    visible: { x: "0%" },
    exit: (direction: number) => ({ x: `${-direction * 100}%` }),
};

function ViewPanel({
    status,
    direction,
}: AppShellProps & { direction: number }) {
    const present = useIsPresent();
    const { view, currentAnime } = status;
    const fade = view === "sites" || view === "account";
    return (
        <motion.div
            inert={!present}
            custom={direction}
            variants={slides}
            initial="enter"
            animate="visible"
            exit="exit"
            transition={slideTransition}
            className={`absolute inset-0 overflow-x-hidden overflow-y-auto ${view === "home" ? "flex flex-col gap-3 px-6 pb-4" : `pr-4 pl-6 ${fade ? "scroll-pb-10 pb-10 mask-[linear-gradient(to_bottom,black_calc(100%-2rem),transparent_calc(100%-0.5rem))]" : "pb-4"}`}`}
        >
            {view === "home" ? (
                <>
                    <div className="relative h-44.5 shrink-0">
                        <AnimatePresence initial={false}>
                            <motion.div
                                className="absolute inset-0"
                                key={
                                    currentAnime
                                        ? JSON.stringify([
                                              currentAnime.siteKey,
                                              currentAnime.title,
                                              currentAnime.episode,
                                          ])
                                        : "idle"
                                }
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.2, ease: "easeOut" }}
                            >
                                {currentAnime ? (
                                    <NowPlayingCard anime={currentAnime} />
                                ) : (
                                    <IdlePanel />
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                    <PrivacyControls status={status} />
                    <WatchTimeSummary
                        sync={status.sync}
                        todaySeconds={status.watchSeconds("daily")}
                        weekSeconds={status.watchSeconds("weekly")}
                    />
                </>
            ) : (
                <SettingsView status={status} section={view} />
            )}
        </motion.div>
    );
}

export function AppShell({ status }: AppShellProps) {
    const [direction, setDirection] = useState(1);
    const connectionState = !status.isAuthenticated
        ? "offline"
        : status.isGatewayReady
          ? "live"
          : "connecting";

    return (
        <div className="flex h-full flex-col gap-3 bg-surface px-6 py-4">
            <div className="flex shrink-0 flex-col gap-2 border-b border-outline-variant pb-3">
                <Header state={connectionState} />
                <ViewTabs
                    view={status.view}
                    onChange={(next) => {
                        if (next === status.view) return;
                        const index = (view: ExtensionStatus["view"]) =>
                            tabs.findIndex((tab) => tab.view === view);
                        setDirection(
                            Math.sign(index(next) - index(status.view)),
                        );
                        status.setView(next);
                    }}
                />
            </div>
            <div className="relative -mx-6 -mb-4 min-h-0 flex-1 overflow-clip">
                <AnimatePresence initial={false} custom={direction}>
                    <ViewPanel
                        key={status.view}
                        status={status}
                        direction={direction}
                    />
                </AnimatePresence>
            </div>
        </div>
    );
}
