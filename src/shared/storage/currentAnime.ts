import { storage } from "wxt/utils/storage";
import type { AnimeState } from "@/shared/types";

/**
 * Current anime state stored in session storage
 * Updated by background on FULL_UPDATE from content script
 * Watched by popup for reactive Now Playing card
 */
export const currentAnimeState = storage.defineItem<AnimeState | null>(
    "session:current_anime",
    {
        fallback: null,
    },
);
