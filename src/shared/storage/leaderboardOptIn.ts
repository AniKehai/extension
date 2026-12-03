import { storage } from "wxt/utils/storage";

export const leaderboardOptIn = storage.defineItem("local:leaderboard_opt_in", {
    fallback: false,
});
