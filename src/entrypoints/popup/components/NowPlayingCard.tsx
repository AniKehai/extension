import { Pause, Play } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { AnimeState } from "@/shared/types";
import { useMotionPreferences } from "@/shared/ui/components/MotionPreferences";
import { useCardVisible } from "./useCardVisible";

interface NowPlayingCardProps {
    anime: AnimeState;
    active: boolean;
}

function formatSiteName(siteKey?: string | null): string {
    if (!siteKey) return "Unknown Site";

    return siteKey
        .split("-")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
}

function formatTime(ms: number): string {
    const totalSeconds = Math.floor(Math.max(0, ms) / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = (n: number) => String(n).padStart(2, "0");

    if (hours > 0) {
        return `${hours}:${pad(minutes)}:${pad(seconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}`;
}

export function NowPlayingCard({ anime, active }: NowPlayingCardProps) {
    const [failedUrl, setFailedUrl] = useState<string | null>(null);
    const visible = useCardVisible(active);
    const reduced = useMotionPreferences().reduced;
    const pulse = visible && anime.isPaused && !reduced;
    const showProgress = anime.showProgress !== false;
    const ticking =
        visible &&
        showProgress &&
        !anime.isPaused &&
        !!anime.durationMs &&
        !!anime.updatedAt;
    const [_tick, setTick] = useState(0);

    // Smoothly tick elapsed progress every 1s from the last published state
    // without polling the background service worker.
    useEffect(() => {
        if (!ticking) return;
        const id = setInterval(() => setTick((t) => t + 1), 1000);
        return () => clearInterval(id);
    }, [ticking]);

    const now = anime.updatedAt ? Math.max(0, Date.now() - anime.updatedAt) : 0;
    const displayCurrentMs = anime.isPaused
        ? anime.currentMs
        : Math.min(anime.currentMs + now, anime.durationMs);
    const durationMs = anime.durationMs;
    const progressPercent =
        durationMs > 0
            ? Math.min(100, (displayCurrentMs / durationMs) * 100)
            : 0;

    const episode =
        anime.episode + (anime.episodeName ? `: ${anime.episodeName}` : "");
    const siteName = anime.siteName || formatSiteName(anime.siteKey);

    return (
        <article className="relative flex h-44.5 w-full shrink-0 flex-col justify-center rounded-lg border border-outline-variant bg-surface-container p-4">
            <div className="flex items-center gap-4">
                <div className="h-36 w-24 shrink-0 overflow-clip rounded-md border border-outline-variant bg-surface-high">
                    {anime.coverUrl && anime.coverUrl !== failedUrl ? (
                        <motion.img
                            key={anime.coverUrl}
                            initial={{ opacity: 0 }}
                            animate={{
                                opacity: anime.isPaused ? 0.8 : 1,
                                scale: anime.isPaused ? 1 : 1.035,
                            }}
                            transition={{ duration: 0.35, ease: "easeOut" }}
                            src={anime.coverUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            onError={() => setFailedUrl(anime.coverUrl ?? null)}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="grid h-full w-full place-items-center px-3 text-center text-[10px] text-on-surface-variant">
                            No cover art yet
                        </div>
                    )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="truncate pr-24 font-sans font-semibold text-[11px] leading-3.5 tracking-[0.4px] text-primary">
                        {siteName}
                    </p>
                    <h3
                        title={anime.title}
                        className="line-clamp-2 wrap-anywhere font-display font-bold text-[19px] leading-5.75 tracking-[-0.3px] text-on-surface"
                    >
                        {anime.title}
                    </h3>
                    <p
                        title={episode}
                        className="line-clamp-2 wrap-anywhere font-sans font-normal text-xs leading-4 text-on-surface-variant"
                    >
                        {episode}
                    </p>

                    {showProgress && (
                        <div className="flex items-center gap-2 pt-2">
                            <span className="font-sans font-medium text-[11px] leading-3.5 text-on-surface-variant tabular-nums whitespace-nowrap">
                                {formatTime(displayCurrentMs)}
                            </span>
                            <div className="h-1.5 flex-1 overflow-clip rounded-full bg-surface-high">
                                <motion.div
                                    className="h-full origin-left rounded-full bg-primary"
                                    initial={false}
                                    animate={{ scaleX: progressPercent / 100 }}
                                    transition={{
                                        duration: anime.isPaused ? 0.15 : 0.9,
                                        ease: "linear",
                                    }}
                                />
                            </div>
                            <span className="font-sans font-medium text-[11px] leading-3.5 text-on-surface-variant tabular-nums whitespace-nowrap">
                                {formatTime(durationMs)}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            <motion.div
                key={anime.isPaused ? "paused" : "playing"}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.18 }}
                className={`absolute top-4 right-4 flex h-5 items-center gap-1 rounded-full border px-2.5 ${anime.isPaused ? "border-outline-variant bg-surface-high text-on-surface" : "border-primary/40 bg-primary/15 text-primary"}`}
            >
                <motion.span
                    aria-hidden
                    className="inline-flex items-center"
                    animate={pulse ? { opacity: [1, 0.45, 1] } : { opacity: 1 }}
                    transition={
                        pulse
                            ? {
                                  duration: 2.6,
                                  repeat: Infinity,
                                  ease: "easeInOut",
                              }
                            : { duration: 0.15 }
                    }
                >
                    {anime.isPaused ? (
                        <Pause
                            size={10}
                            strokeWidth={2.5}
                            className="fill-current text-on-surface-variant"
                        />
                    ) : (
                        <Play
                            size={10}
                            strokeWidth={2.5}
                            className="fill-current"
                        />
                    )}
                </motion.span>
                <span className="font-sans font-semibold text-[11px] leading-none tracking-[0.4px] [text-box:trim-both_cap_alphabetic] whitespace-nowrap">
                    {anime.isPaused ? "PAUSED" : "PLAYING"}
                </span>
            </motion.div>
        </article>
    );
}
