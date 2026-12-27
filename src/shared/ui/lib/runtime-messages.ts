import type { UserStatsResponse } from "@/shared/api";
import { DISCORD_LOGIN_MS, LOGIN_EXPIRED } from "@/shared/constants";
import { withTimeout } from "@/shared/withTimeout";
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
    const result = await withTimeout(
        request<{ user: DiscordUser | null }>({ type: "FETCH_DISCORD_USER" }),
        50_000,
        "Could not load your Discord profile.",
    );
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
    return withTimeout(
        request<StatusResponse>({ type: "GET_STATUS" }),
        10_000,
        "Account check timed out.",
    );
}

export function loginDiscord(): Promise<LoginResponse> {
    return withTimeout(
        request<LoginResponse>({ type: "LOGIN_DISCORD" }),
        DISCORD_LOGIN_MS + 30_000,
        LOGIN_EXPIRED,
    );
}

export function cancelDiscordLogin(tabId: number): Promise<SimpleResponse> {
    return withTimeout(
        request<SimpleResponse>({ type: "CANCEL_DISCORD_LOGIN", tabId }),
        10_000,
        "Could not cancel Discord sign-in.",
    );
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
