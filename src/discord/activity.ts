import {
    MAX_EPISODE_LENGTH,
    MAX_EPISODE_NAME_LENGTH,
    MAX_STATE_LENGTH,
    MAX_TITLE_LENGTH,
    sanitizeCoverUrl,
    sanitizeString,
} from "@/lib/sanitize";
import type { PlaybackState } from "@/lib/types";
import { APPLICATION_ID } from "@/lib/utils";
import { version } from "../../package.json";
import { getAppAssetId, getLargeImageKey } from "./assets";

interface ActivityDetails {
    title: string;
    episode: string;
    episodeName?: string;
    coverUrl: string;
    currentMs: number;
    durationMs: number;
    isPaused: boolean;
    showProgress?: boolean;
    activityName?: string;
    siteName?: string;
}

export type ActivityPayload = PlaybackState & ActivityDetails;

export async function buildActivity(state: ActivityPayload) {
    const isStopped = state.type === "STOPPED";

    const title = sanitizeString(state.title, MAX_TITLE_LENGTH);
    const episode = sanitizeString(state.episode, MAX_EPISODE_LENGTH);
    const episodeName = sanitizeString(
        state.episodeName,
        MAX_EPISODE_NAME_LENGTH,
    );
    const coverUrl = sanitizeCoverUrl(state.coverUrl);

    const activityName =
        sanitizeString(state.activityName, MAX_TITLE_LENGTH) || "Anime";

    let largeImage: string | undefined;
    let smallImage: string | undefined;

    if (!isStopped) {
        largeImage = coverUrl
            ? await getLargeImageKey(coverUrl)
            : await getAppAssetId("default_cover");

        smallImage = await getAppAssetId(state.isPaused ? "pause" : "play");
    }

    let timestamps: { start?: number; end?: number } | undefined;
    if (
        !isStopped &&
        !state.isPaused &&
        state.showProgress !== false &&
        state.currentMs > 0 &&
        state.durationMs > 0
    ) {
        const start = Math.floor(Date.now() - state.currentMs);
        const end = Math.floor(start + state.durationMs);
        timestamps = { start, end };
    }

    const presenceState = (
        episode + (episodeName ? `: ${episodeName}` : "")
    ).slice(0, MAX_STATE_LENGTH);

    const site = sanitizeString(state.siteName, MAX_STATE_LENGTH);
    const playback = state.isPaused ? "paused" : "playing";

    const activity: Record<string, unknown> = {
        name: activityName,
        type: 3,
        application_id: APPLICATION_ID,
        details: title,
        state: presenceState,
        timestamps,
        assets: {
            large_image: largeImage,
            large_text: `AniKehai v${version}`,
            small_image: smallImage,
            small_text: site
                ? `${playback} on ${site}`.slice(0, MAX_STATE_LENGTH)
                : playback,
        },
    };

    const payload = {
        op: 3,
        d: {
            since: null,
            activities: isStopped ? [] : [activity],
            status: "online",
            afk: false,
        },
    };

    return { payload, timestamps, isStopped };
}
