import { motion } from "motion/react";
import { AuthActionFooter } from "./AuthActionFooter";
import { BrandingHeader } from "./BrandingHeader";
import { FeatureHighlights } from "./FeatureHighlights";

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
            className="flex h-full flex-col bg-surface"
        >
            <div className="flex-1 flex flex-col items-center justify-center px-5 py-6 overflow-y-auto">
                <BrandingHeader />
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: "easeOut", delay: 0.15 }}
                    className="w-full max-w-[380px] mt-8"
                >
                    <FeatureHighlights />
                </motion.div>
            </div>

            {error && (
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="mx-5 mb-4"
                >
                    <div className="flex items-start gap-3 rounded-xl border border-error/30 bg-error/10 p-4 text-error">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="h-5 w-5 flex-shrink-0 mt-0.5"
                            aria-hidden="true"
                        >
                            <circle cx="12" cy="12" r="10" />
                            <line x1="15" y1="9" x2="9" y2="15" />
                            <line x1="9" y1="9" x2="15" y2="15" />
                        </svg>
                        <p className="text-body text-on-surface-variant/90">
                            {error}
                        </p>
                    </div>
                </motion.div>
            )}

            <div className="shrink-0 px-5 pb-6">
                <AuthActionFooter
                    onConnect={onConnect}
                    isConnecting={isConnecting}
                />
            </div>
        </motion.div>
    );
}
