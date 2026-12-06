import { type HTMLMotionProps, motion } from "motion/react";
import type { ReactNode } from "react";

type ButtonVariant = "discord" | "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    leadingIcon?: ReactNode;
    trailingIcon?: ReactNode;
    isLoading?: boolean;
    loadingText?: string;
    children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
    discord:
        "bg-discord text-on-discord hover:opacity-90 focus-visible:ring-discord",
    primary:
        "bg-primary text-on-primary hover:opacity-90 focus-visible:ring-primary",
    secondary:
        "bg-surface-high text-on-surface border border-outline-variant hover:bg-surface-high/80 focus-visible:ring-outline",
    ghost: "bg-transparent text-on-surface-variant hover:bg-surface-low focus-visible:ring-outline",
};

const sizeClasses: Record<ButtonSize, string> = {
    sm: "px-3 py-1.5 text-label-md",
    md: "px-4 py-2.5 text-label-lg",
    lg: "px-6 py-3 text-label-lg",
};

const baseClasses =
    "inline-flex items-center justify-center gap-2 rounded-full font-label font-semibold transition-opacity duration-fast ease-out disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

export function Button({
    variant = "primary",
    size = "md",
    leadingIcon,
    trailingIcon,
    isLoading = false,
    loadingText = "Loading…",
    children,
    className = "",
    whileTap = { scale: 0.97 },
    ...props
}: ButtonProps) {
    return (
        <motion.button
            type="button"
            whileTap={whileTap}
            disabled={isLoading || props.disabled}
            aria-busy={isLoading}
            className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
            {...props}
        >
            {isLoading ? (
                <>
                    <svg
                        className="h-4 w-4 animate-spin"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                            fill="none"
                        />
                        <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                    </svg>
                    <span>{loadingText}</span>
                </>
            ) : (
                <>
                    {leadingIcon && (
                        <span aria-hidden="true" className="flex-shrink-0">
                            {leadingIcon}
                        </span>
                    )}
                    <span>{children}</span>
                    {trailingIcon && (
                        <span aria-hidden="true" className="flex-shrink-0">
                            {trailingIcon}
                        </span>
                    )}
                </>
            )}
        </motion.button>
    );
}
