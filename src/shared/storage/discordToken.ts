import { storage } from "wxt/utils/storage";

export const discordToken = storage.defineItem("local:discord_token", {
    fallback: null as string | null,
});
