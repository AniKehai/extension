import { storage } from "wxt/utils/storage";
import type { ChangelogEntry } from "@/lib/api";

export const changelogs = storage.defineItem<ChangelogEntry[]>(
    "local:changelogs",
    {
        fallback: [],
    },
);
