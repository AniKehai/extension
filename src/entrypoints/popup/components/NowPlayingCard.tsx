import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import type { AnimeState } from "@/shared/types";

interface NowPlayingCardProps {
    anime: AnimeState;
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

export function NowPlayingCard({ anime }: NowPlayingCardProps) {
    const [imageFailed, setImageFailed] = useState(false);
    const [_tick, setTick] = useState(0);

    // Smoothly tick elapsed progress every 1s from the last published state
    // without polling the background service worker.
    useEffect(() => {
        if (anime.isPaused || !anime.durationMs || !anime.updatedAt) return;
        const id = setInterval(() => setTick((t) => t + 1), 1000);
        return () => clearInterval(id);
    }, [anime.isPaused, anime.durationMs, anime.updatedAt]);

    const now = anime.updatedAt ? Math.max(0, Date.now() - anime.updatedAt) : 0;
    const displayCurrentMs = anime.isPaused
        ? anime.currentMs
        : Math.min(anime.currentMs + now, anime.durationMs);
    const durationMs = anime.durationMs;
    const progressPercent =
        durationMs > 0
            ? Math.min(100, (displayCurrentMs / durationMs) * 100)
            : 0;

    const showProgress = anime.showProgress !== false;

    const episode =
        anime.episode + (anime.episodeName ? `: ${anime.episodeName}` : "");
    const siteName = anime.siteName || formatSiteName(anime.siteKey);

    return (
        <article className="relative flex h-44.5 w-full shrink-0 flex-col justify-center rounded-lg border border-outline-variant bg-surface-container p-4">
            <div className="flex items-center gap-4">
                <div className="h-36 w-24 shrink-0 overflow-clip rounded-md border border-outline-variant bg-surface-high">
                    {anime.coverUrl && !imageFailed ? (
                        <img
                            src={anime.coverUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            onError={() => setImageFailed(true)}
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
                                <div
                                    className="h-full rounded-full bg-primary"
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>
                            <span className="font-sans font-medium text-[11px] leading-3.5 text-on-surface-variant tabular-nums whitespace-nowrap">
                                {formatTime(durationMs)}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {anime.isPaused ? (
                <div className="absolute top-4 right-4 flex items-center gap-1 rounded-full border border-outline-variant bg-surface-high px-2.5 py-0.5">
                    <Pause
                        size={10}
                        strokeWidth={2.5}
                        className="fill-current text-on-surface-variant"
                        aria-hidden="true"
                    />
                    <span className="font-sans font-semibold text-[11px] leading-3.5 tracking-[0.4px] text-on-surface whitespace-nowrap">
                        PAUSED
                    </span>
                </div>
            ) : (
                <div className="absolute top-4 right-4 flex items-center gap-1 rounded-full border border-primary/40 bg-primary/15 px-2.5 py-0.5">
                    <Play
                        size={10}
                        strokeWidth={2.5}
                        className="fill-current text-primary"
                        aria-hidden="true"
                    />
                    <span className="font-sans font-semibold text-[11px] leading-3.5 tracking-[0.4px] text-primary whitespace-nowrap">
                        PLAYING
                    </span>
                </div>
            )}
        </article>
    );
}
