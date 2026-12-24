import type { UserStatsResponse } from "@/shared/api";
import type {
    DiscordUser,
    LoginResponse,
    LogoutResponse,
    RuntimeMessage,
    SimpleResponse,
    StatusResponse,
} from "../../../shared/types";

async function request<Response>(message: RuntimeMessage): Promise<Response> {
    const response = await browser.runtime.sendMessage(message);
    if (!response) throw new Error("AniKehai did not respond.");
    if (response.success === false) throw new Error(response.error);
    return response;
}

export async function getDiscordUser() {
    const result = await request<{ user: DiscordUser | null }>({
        type: "FETCH_DISCORD_USER",
    });
    return result.user;
}

export async function fetchUserStats(verifyMembership = false) {
    const result = await request<{ stats: UserStatsResponse | null }>({
        type: "GET_USER_STATS",
        verifyMembership,
    }).catch(() => null);
    return result?.stats ?? null;
}

export function setLeaderboardOptIn(enabled: boolean) {
    return request<SimpleResponse>({ type: "SET_LEADERBOARD_OPT_IN", enabled });
}

export function getStatus(): Promise<StatusResponse> {
    return request({ type: "GET_STATUS" });
}

export function loginDiscord(): Promise<LoginResponse> {
    return request({ type: "LOGIN_DISCORD" });
}

export function cancelDiscordLogin(tabId: number): Promise<SimpleResponse> {
    return request({ type: "CANCEL_DISCORD_LOGIN", tabId });
}

export function logoutDiscord(
    confirmationId?: string,
): Promise<LogoutResponse> {
    return request({ type: "LOGOUT_DISCORD", confirmationId });
}

export function setActivityEnabled(enabled: boolean): Promise<SimpleResponse> {
    return request({
        type: "SET_ACTIVITY_ENABLED",
        enabled,
    });
}

export function setPrivacyEnabled(enabled: boolean): Promise<SimpleResponse> {
    return request({
        type: "SET_PRIVACY_ENABLED",
        enabled,
    });
}

export function setResetActivityTimeout(
    value: number,
): Promise<SimpleResponse> {
    return request({
        type: "SET_RESET_ACTIVITY_TIMEOUT",
        value,
    });
}

export function setCheckActivityInterval(
    value: number,
): Promise<SimpleResponse> {
    return request({
        type: "SET_CHECK_ACTIVITY_INTERVAL",
        value,
    });
}
