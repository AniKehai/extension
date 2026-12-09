import { storage } from "wxt/utils/storage";
import type {
    LeaderboardEntry,
    LeaderboardPeriod,
    UserPeriodStat,
} from "@/shared/api";

export interface LeaderboardStorageData {
    period: LeaderboardPeriod;
    entries: LeaderboardEntry[];
    fetchedAt: number;
}

export const leaderboard = storage.defineItem<LeaderboardStorageData | null>(
    "local:leaderboard",
    {
        fallback: null,
    },
);

export interface UserStatsStorageData {
    isGuildMember: boolean;
    leaderboardOptIn: boolean;
    inviteUrl: string | null;
    stats: {
        daily: UserPeriodStat;
        weekly: UserPeriodStat;
        monthly: UserPeriodStat;
        allTime: UserPeriodStat;
    } | null;
    user: {
        discordId: string;
        username: string;
        globalName: string | null;
        avatarUrl: string | null;
    };
    fetchedAt: number;
}

export const userStats = storage.defineItem<UserStatsStorageData | null>(
    "local:user_stats",
    {
        fallback: null,
    },
);
