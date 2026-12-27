import { useEffect, useState } from "react";
import { browser } from "wxt/browser";
import { logger } from "@/shared/logger";
import {
    currentAnimeState,
    type WatchTimeAccumulatorData,
    watchTimeAccumulator,
} from "@/shared/storage";
import type { AnimeState } from "@/shared/types";

function notifyOnline() {
    void browser.runtime
        .sendMessage({ type: "NETWORK_RESTORED" })
        .catch(() => {});
}

export function usePlaybackSnapshot() {
    const [online, setOnline] = useState(() => navigator.onLine);
    useEffect(() => {
        const update = () => {
            setOnline(navigator.onLine);
            if (navigator.onLine) notifyOnline();
        };
        window.addEventListener("online", update);
        window.addEventListener("offline", update);
        return () => {
            window.removeEventListener("online", update);
            window.removeEventListener("offline", update);
        };
    }, []);
    const [currentAnime, setCurrentAnime] = useState<AnimeState | null>(null);
    const [accumulator, setAccumulator] =
        useState<WatchTimeAccumulatorData | null>(null);

    useEffect(() => {
        let mounted = true;
        let receivedAnime = false;
        let receivedAccumulator = false;
        const unwatchWatchTimeAccumulator = watchTimeAccumulator.watch(
            (value) => {
                receivedAccumulator = true;
                setAccumulator(value);
            },
        );

        const unwatchCurrentAnime = currentAnimeState.watch((anime) => {
            receivedAnime = true;
            setCurrentAnime(anime);
        });

        currentAnimeState
            .getValue()
            .then((value) => {
                if (mounted && !receivedAnime) setCurrentAnime(value);
            })
            .catch((error: unknown) =>
                logger.warn("[popup] anime read failed", error),
            );

        watchTimeAccumulator
            .getValue()
            .then((value) => {
                if (mounted && !receivedAccumulator) {
                    setAccumulator(value);
                    if (value.offlinePending && navigator.onLine)
                        notifyOnline();
                }
            })
            .catch((error: unknown) =>
                logger.warn("[popup] watch time read failed", error),
            );

        return () => {
            mounted = false;
            unwatchCurrentAnime();
            unwatchWatchTimeAccumulator();
        };
    }, []);
    return { online, currentAnime, setCurrentAnime, accumulator };
}
