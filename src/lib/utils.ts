export const DISCORD_SERVER_URL = "https://discord.gg/3MBMWCJs8d";

export const APPLICATION_ID = "1526911509878538340";

export const FIREFOX_ANALYTICS_PERMISSION = "technicalAndInteraction";

export const DISCORD_LOGIN_MS = 10 * 60_000;
export const LOGIN_EXPIRED = "Discord sign-in timed out. Please try again.";

export const RESET_ACTIVITY_TIMEOUT = 10;
export const CHECK_ACTIVITY_INTERVAL = 5;

export function withTimeout<T>(
    request: Promise<T>,
    ms: number,
    message: string,
) {
    let timer: ReturnType<typeof setTimeout>;
    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), ms);
    });
    return Promise.race([request, timeout]).finally(() => clearTimeout(timer));
}
