import type { AnimeSite } from "@/lib/types";
import { getStandardVideoStats, normalizeText } from "@/scraper/parser";

const PLAYER = "iframe[data-mq-frame], iframe.mq-screen__frame";

const IDLE = { currentMs: 0, durationMs: 0, isPaused: null };
let sample:
    | {
          player: HTMLIFrameElement;
          src: string;
          at: number;
          currentMs: number;
          durationMs: number;
          isPaused: boolean;
      }
    | undefined;

function isClock(value: unknown) {
    return (
        typeof value === "number" ||
        (typeof value === "string" && /^\d+(?:\.\d+)?$/.test(value))
    );
}

function onPlayerMessage(event: MessageEvent) {
    if (!event.isTrusted || event.origin !== location.origin) return;
    const player = document.querySelector<HTMLIFrameElement>(PLAYER);
    if (
        !player ||
        player.hidden ||
        !event.source ||
        event.source !== player.contentWindow
    )
        return;
    let message = event.data;
    if (typeof message === "string") {
        if (message.length > 4096) return;
        try {
            message = JSON.parse(message);
        } catch {
            return;
        }
    }
    // AniWatch relays two timing formats from its embedded mirrors.
    const data = message?.type === "PLAYER_EVENT" ? message.data : message;
    const type = data?.event ?? data?.type;
    if (["complete", "ended", "fallback", "next"].includes(type)) {
        sample = undefined;
        return;
    }
    if (
        message?.type !== "PLAYER_EVENT" &&
        message?.source !== "vp" &&
        type !== "time"
    )
        return;
    const seconds = data?.currentTime ?? data?.time;
    const duration = data?.duration;
    if (!isClock(seconds) || !isClock(duration)) return;
    const currentMs = Math.round(Number(seconds) * 1000);
    const durationMs = Math.round(Number(duration) * 1000);
    if (
        !Number.isSafeInteger(currentMs) ||
        !Number.isSafeInteger(durationMs) ||
        durationMs <= 0 ||
        currentMs < 0 ||
        currentMs > durationMs
    )
        return;
    sample = {
        player,
        src: player.src,
        at: Date.now(),
        currentMs,
        durationMs,
        isPaused: data.paused === true || type === "pause" || type === "paused",
    };
}

const aniwatchStrategy: AnimeSite = {
    domains: ["aniwatch.cx"],
    coverDomains: ["aniwatch.cx"],
    iframe_src: [
        "anisrc.com",
        "vidnest.fun",
        "tryembed.us.cc",
        "megaplay.buzz",
    ],
    directVideo: true,

    getAnimeMetadata: () => {
        const heading = document.querySelector(".mq-nowplaying__h .mq-flip");
        const active = document.querySelector<HTMLElement>(
            '.mq-reel__ep[aria-current="true"], .mq-reel__ep.mq-on',
        );
        const number = normalizeText(active?.dataset.episode);
        const label = number ? `Episode ${number}` : null;
        const episode =
            normalizeText(
                document.querySelector("[data-mq-now]")?.textContent,
            ) ?? label;
        const name = document.querySelector<HTMLElement>("[data-mq-now-name]");
        const inline = name?.hidden
            ? null
            : normalizeText(name?.textContent?.replace(/^\s*:\s*/, ""));
        const listed =
            label === episode ? normalizeText(active?.dataset.name) : null;
        const episodeName = [inline, listed].find(
            (value) => value && value !== episode && value !== number,
        );

        return {
            title:
                normalizeText(heading?.getAttribute("data-mq-en")) ??
                normalizeText(heading?.textContent),
            episode,
            episodeName: episodeName ?? null,
            coverUrl:
                document.querySelector<HTMLImageElement>(
                    ".mq-showcard__art img",
                )?.src || null,
        };
    },

    observePlayback: () => {
        window.addEventListener("message", onPlayerMessage);
        return () => {
            window.removeEventListener("message", onPlayerMessage);
            sample = undefined;
        };
    },

    getProgressStats: () => {
        if (window.frameElement?.matches(PLAYER)) return IDLE;
        const player = document.querySelector<HTMLIFrameElement>(PLAYER);
        if (!player) return getStandardVideoStats();
        if (player.hidden || !player.contentDocument) return IDLE;

        const stats = getStandardVideoStats(player.contentDocument);
        if (stats.durationMs || stats.currentMs || stats.isPaused === false) {
            sample = undefined;
            return stats;
        }
        if (
            !sample ||
            player !== sample.player ||
            player.src !== sample.src ||
            Date.now() - sample.at >= 15000
        )
            return IDLE;
        const { currentMs, durationMs, isPaused } = sample;
        sample = undefined;
        return { currentMs, durationMs, isPaused };
    },
};

export default aniwatchStrategy;
