import { User } from "lucide-react";
import { getAvatarUrl, getDisplayName } from "@/discord/profile";
import type { DiscordUser } from "@/lib/types";

interface AvatarProps {
    user: DiscordUser | null;
    size?: "sm" | "md" | "lg" | "fill";
    className?: string;
    alt?: string;
}

const SIZE_CLASSES = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-12 w-12 text-base",
    fill: "h-full w-full text-xs",
};

const ICON_SIZES = { sm: 12, md: 16, lg: 20, fill: 14 };

const RING_CLASSES = {
    sm: "ring-[1.5px]",
    md: "ring-2",
    lg: "ring-2",
    fill: "ring-0",
};

const SIZE_TO_AVATAR_SIZE = {
    sm: 32,
    md: 40,
    lg: 48,
    fill: 128,
};

export function Avatar({
    user,
    size = "md",
    className = "",
    alt,
}: AvatarProps) {
    const avatarUrl = user
        ? getAvatarUrl(user, SIZE_TO_AVATAR_SIZE[size])
        : null;
    const displayName = user ? getDisplayName(user) : "Unknown User";
    const initials = displayName
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    return (
        <div
            role="img"
            aria-label={alt ?? `${displayName}'s avatar`}
            className={`flex items-center justify-center rounded-full bg-linear-to-br from-primary/20 to-discord/20 ring-white/10 ${RING_CLASSES[size]} ${className}`}
        >
            {avatarUrl ? (
                <img
                    src={avatarUrl}
                    alt=""
                    className={`rounded-full object-cover ${SIZE_CLASSES[size]}`}
                />
            ) : (
                <span
                    className={`grid place-items-center font-semibold text-primary ${SIZE_CLASSES[size]}`}
                >
                    {initials || (
                        <User size={ICON_SIZES[size]} strokeWidth={2} />
                    )}
                </span>
            )}
        </div>
    );
}
