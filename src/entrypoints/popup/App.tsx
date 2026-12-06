import { AnimatePresence, motion } from "motion/react";
import { useExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";
import { AppShell } from "./components/AppShell";
import { AuthGateModal } from "./components/AuthGateModal";

export default function App() {
    const status = useExtensionStatus();

    if (status.isBootstrapping) {
        return (
            <div className="flex h-full w-full items-center justify-center bg-surface">
                <motion.div
                    className="h-8 w-8 rounded-full border-2 border-outline-variant border-t-primary"
                    animate={{ rotate: 360 }}
                    transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        ease: "linear",
                    }}
                />
            </div>
        );
    }

    return (
        <div className="flex h-full w-full flex-col bg-surface">
            <div
                aria-hidden={!status.isAuthenticated}
                inert={!status.isAuthenticated ? true : undefined}
                className={
                    status.isAuthenticated
                        ? "flex-1 flex flex-col min-h-0"
                        : "flex-1 flex flex-col min-h-0 pointer-events-none select-none opacity-40 blur-[2px]"
                }
            >
                <AppShell status={status} />
            </div>

            <AnimatePresence>
                {!status.isAuthenticated && (
                    <AuthGateModal
                        onLogin={status.login}
                        isLoading={status.isAuthLoading}
                        error={status.error}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
