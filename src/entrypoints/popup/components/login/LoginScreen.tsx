import { motion } from "motion/react";
import { AlertBanner } from "@/shared/ui/components/AlertBanner";
import { AuthActionFooter } from "./AuthActionFooter";
import { BrandingHeader } from "./BrandingHeader";
import { FeatureList } from "./FeatureList";
import { HeroSection } from "./HeroSection";

interface LoginScreenProps {
    onConnect: () => void;
    isConnecting: boolean;
    error: string | null;
}

export function LoginScreen({
    onConnect,
    isConnecting,
    error,
}: LoginScreenProps) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="flex h-full w-full flex-col bg-surface px-6 py-4"
        >
            <BrandingHeader />
            <div className="flex-1 flex flex-col items-center justify-center gap-6 w-full min-h-px">
                <HeroSection />
                <FeatureList />
                {error && (
                    <AlertBanner
                        variant="error"
                        title="Unable to connect"
                        description={error}
                    />
                )}
                <AuthActionFooter
                    onConnect={onConnect}
                    isConnecting={isConnecting}
                />
            </div>
        </motion.div>
    );
}
