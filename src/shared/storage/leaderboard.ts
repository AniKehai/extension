import { storage } from "wxt/utils/storage";
import type {
    LeaderboardEntry,
    LeaderboardPeriod,
    UserStatsResponse,
} from "@/shared/api";

export interface LeaderboardStorageData {
    period: LeaderboardPeriod;
    limit?: number;
    periodKey?: string;
    entries: LeaderboardEntry[];
    fetchedAt: number;
}

export const leaderboard = storage.defineItem<LeaderboardStorageData | null>(
    "local:leaderboard",
    {
        fallback: null,
    },
);

export interface UserStatsStorageData extends UserStatsResponse {
    fetchedAt: number;
}

export const userStats = storage.defineItem<UserStatsStorageData | null>(
    "local:user_stats",
    {
        fallback: null,
    },
);
