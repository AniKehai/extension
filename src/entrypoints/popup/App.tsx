import { AnimatePresence, motion } from "motion/react";
import { useMotionPreferences } from "@/shared/ui/components/MotionPreferences";
import { useExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";
import { AppShell } from "./components/AppShell";
import { LoginScreen } from "./components/login/LoginScreen";

export default function App() {
    const status = useExtensionStatus();
    const { reduced } = useMotionPreferences();

    if (status.isBootstrapping) {
        return (
            <div className="flex h-full w-full items-center justify-center bg-surface">
                <motion.div
                    className="h-8 w-8 rounded-full border-2 border-outline-variant border-t-primary"
                    animate={reduced ? undefined : { rotate: 360 }}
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
        <AnimatePresence mode="wait" initial={false}>
            {status.isAuthenticated ? (
                <motion.div
                    key="app-shell"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="flex h-full w-full flex-col bg-surface"
                >
                    <AppShell status={status} />
                </motion.div>
            ) : (
                <motion.div
                    key="login-screen"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="flex h-full w-full flex-col bg-surface"
                >
                    <LoginScreen
                        onConnect={status.login}
                        isConnecting={status.isAuthLoading}
                        error={status.error}
                    />
                </motion.div>
            )}
        </AnimatePresence>
    );
}
