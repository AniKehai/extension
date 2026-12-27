export interface BackendRetry {
    failures: number;
    at: number;
    automatic: boolean;
}

export const SESSION_KEYS = [
    "discord_token",
    "backend_jwt",
    "backend_auth_retry",
    "api_pause_until",
];

export async function readSessionStatus() {
    const stored = await browser.storage.local.get(SESSION_KEYS);
    const retry = stored.backend_auth_retry as BackendRetry | null | undefined;
    const signedIn = !!stored.discord_token;
    const label = !signedIn
        ? "Signed out"
        : retry
          ? retry.automatic
              ? "Retry scheduled"
              : "Sign in again"
          : stored.backend_jwt
            ? "Session saved"
            : "No session";
    return {
        signedIn,
        label,
        retryAt: Math.max(
            retry?.at ?? 0,
            typeof stored.api_pause_until === "number"
                ? stored.api_pause_until
                : 0,
        ),
    };
}
