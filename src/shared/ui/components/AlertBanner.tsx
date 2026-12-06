import { motion } from "motion/react";
import type { JSX, ReactNode } from "react";

type AlertVariant = "error" | "warning" | "info" | "success";

interface AlertBannerProps {
    variant?: AlertVariant;
    title: string;
    description?: ReactNode;
    onDismiss?: () => void;
    className?: string;
}

const variantClasses: Record<AlertVariant, string> = {
    error: "bg-error/10 border-error/30 text-error",
    warning: "bg-amber/10 border-amber/30 text-amber",
    info: "bg-primary/10 border-primary/30 text-primary",
    success: "bg-success/10 border-success/30 text-success",
};

const iconMap: Record<AlertVariant, JSX.Element> = {
    error: (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5 flex-shrink-0"
            aria-hidden="true"
        >
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
    ),
    warning: (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5 flex-shrink-0"
            aria-hidden="true"
        >
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
    ),
    info: (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5 flex-shrink-0"
            aria-hidden="true"
        >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
    ),
    success: (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5 flex-shrink-0"
            aria-hidden="true"
        >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
    ),
};

export function AlertBanner({
    variant = "info",
    title,
    description,
    onDismiss,
    className = "",
}: AlertBannerProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${variantClasses[variant]} ${className}`}
            role="alert"
        >
            <span className="flex-shrink-0 mt-0.5">{iconMap[variant]}</span>
            <div className="flex-1 min-w-0">
                <p className="font-semibold text-body-lg">{title}</p>
                {description && (
                    <p className="mt-1 text-body text-on-surface-variant/90">
                        {description}
                    </p>
                )}
            </div>
            {onDismiss && (
                <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={onDismiss}
                    className="flex-shrink-0 rounded-lg p-1 text-on-surface-variant/60 hover:text-on-surface hover:bg-white/5 transition-colors"
                    aria-label="Dismiss"
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-4 w-4"
                        aria-hidden="true"
                    >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </motion.button>
            )}
        </motion.div>
    );
}
