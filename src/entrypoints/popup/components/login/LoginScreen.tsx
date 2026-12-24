import { motion } from "motion/react";
import { AlertBanner } from "@/shared/ui/components/AlertBanner";
import { UsageStatistics } from "@/shared/ui/components/UsageStatistics";
import type { ExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";
import { AuthActionFooter } from "./AuthActionFooter";
import { BrandingHeader } from "./BrandingHeader";
import { FeatureList } from "./FeatureList";
import { HeroSection } from "./HeroSection";

export function LoginScreen({ status }: { status: ExtensionStatus }) {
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
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-4 overflow-y-auto py-3 *:shrink-0">
                <HeroSection />
                <FeatureList />
                <UsageStatistics status={status} />
                {error && (
                    <AlertBanner
                        variant="error"
                        title="Something went wrong"
                        description={error}
                    />
                )}
                <AuthActionFooter
                    onConnect={login}
                    isConnecting={isAuthLoading}
                />
            </div>
        </motion.div>
    );
}
