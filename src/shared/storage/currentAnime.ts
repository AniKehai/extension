import { storage } from "wxt/utils/storage";
import type { AnimeState } from "@/shared/types";

export const currentAnimeState = storage.defineItem<AnimeState | null>(
    "session:current_anime",
    {
        fallback: null,
    },
);
