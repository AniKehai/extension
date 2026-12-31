export function normalizeText(value: unknown): string | null {
    return typeof value === "string"
        ? value.replace(/\s+/g, " ").trim() || null
        : null;
}

export function decodeEpisode(segment: string): string | null {
    try {
        return normalizeText(decodeURIComponent(segment));
    } catch {
        return null;
    }
}

function parseClock(timeStr: string | null | undefined): number | null {
    if (!timeStr) return null;

    const clock = timeStr.trim().replace(/^[-−]\s*/, "");
    if (!/^\d+(?::\d{1,2}){1,2}$/.test(clock)) return null;
    const parts = clock.split(":").map(Number);
    if (parts.slice(1).some((part) => part >= 60)) return null;
    const ms = parts.reduce((total, part) => total * 60 + part, 0) * 1000;
    return Number.isSafeInteger(ms) ? ms : null;
}

export function parseTimeText(timeStr: string | null | undefined): number {
    return parseClock(timeStr) ?? 0;
}

export function getStandardVideoStats(playerDocument: Document = document) {
    let bestVideo: HTMLVideoElement | null = null;
    let maxArea = -1;
    let playing = false;

    for (const video of playerDocument.querySelectorAll("video")) {
        const active =
            !video.paused && !video.ended && Number.isFinite(video.duration);
        const rect = video.getBoundingClientRect();
        const area = rect.width * rect.height;
        if (
            area <= 0 &&
            !video.matches(":fullscreen") &&
            playerDocument.pictureInPictureElement !== video
        )
            continue;
        if ((active && !playing) || (active === playing && area > maxArea)) {
            playing = active;
            maxArea = area;
            bestVideo = video;
        }
    }

    const videoElement = bestVideo;

    if (videoElement) {
        const duration =
            videoElement.duration && Number.isFinite(videoElement.duration)
                ? Math.floor(videoElement.duration * 1000)
                : 0;

        const current =
            videoElement.currentTime &&
            Number.isFinite(videoElement.currentTime)
                ? Math.floor(videoElement.currentTime * 1000)
                : 0;

        return {
            currentMs: current,
            durationMs: duration,
            isPaused: videoElement.paused || videoElement.ended,
        };
    }

    const elapsedElement = playerDocument.querySelector(".jw-text-elapsed");
    const countdownElement = playerDocument.querySelector(".jw-text-countdown");
    const pausedElement = playerDocument.querySelector(".jw-state-paused");

    if (elapsedElement || countdownElement) {
        const currentMs = parseTimeText(elapsedElement?.textContent);
        const remainingMs = parseClock(countdownElement?.textContent);

        return {
            currentMs,
            durationMs: remainingMs !== null ? currentMs + remainingMs : 0,
            isPaused: !!pausedElement,
        };
    }

    return {
        currentMs: 0,
        durationMs: 0,
        isPaused: null,
    };
}
