import { storage } from "wxt/utils/storage";
import type { DiscordUser } from "../types";

export const discordUser = storage.defineItem("local:discord_user", {
    fallback: null as DiscordUser | null,
});
