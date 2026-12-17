import { APPLICATION_ID, MOBILE_REDIRECT_URI } from "@/shared/constants";
import { logger } from "@/shared/logger";
import type { LoginResponse } from "@/shared/types";
import { fetchDiscordUser } from "./profile";
import { exchangeForBackendToken } from "./tokens";

function base64Url(bytes: Uint8Array | ArrayBuffer) {
    return btoa(String.fromCharCode(...new Uint8Array(bytes)))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
}

function generateCodeVerifier() {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return base64Url(array);
}

function generateOAuthState() {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return base64Url(array);
}

async function generateCodeChallenge(verifier: string) {
    const encoder = new TextEncoder();
    const data = encoder.encode(verifier);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return base64Url(digest);
}

function buildAuthUrl(redirectUri: string, challenge: string, state: string) {
    const authUrl = new URL("https://discord.com/oauth2/authorize");
    authUrl.searchParams.set("client_id", APPLICATION_ID);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("redirect_uri", redirectUri);
    authUrl.searchParams.set("scope", "openid sdk.social_layer_presence");
    authUrl.searchParams.set("code_challenge", challenge);
    authUrl.searchParams.set("code_challenge_method", "S256");
    authUrl.searchParams.set("state", state);
    return authUrl.toString();
}

function validateRedirectUrl(
    urlStr: string,
    expectedOrigin: string,
    expectedPath: string,
): boolean {
    try {
        const url = new URL(urlStr);
        return url.origin === expectedOrigin && url.pathname === expectedPath;
    } catch {
        return false;
    }
}

export async function loginWithDiscord(): Promise<LoginResponse> {
    try {
        const verifier = generateCodeVerifier();
        const challenge = await generateCodeChallenge(verifier);
        const state = generateOAuthState();

        const hasLaunchWebAuthFlow =
            typeof browser?.identity?.getRedirectURL === "function" &&
            typeof browser?.identity?.launchWebAuthFlow === "function";

        if (hasLaunchWebAuthFlow) {
            const redirectUri = browser.identity.getRedirectURL();
            const authUrl = buildAuthUrl(redirectUri, challenge, state);

            const responseUrl = await browser.identity.launchWebAuthFlow({
                url: authUrl,
                interactive: true,
            });

            if (!responseUrl) throw new Error("No response url generated.");

            // Validate state, origin, and path
            const expectedOrigin = new URL(redirectUri).origin;
            const expectedPath = new URL(redirectUri).pathname;
            if (
                !validateRedirectUrl(responseUrl, expectedOrigin, expectedPath)
            ) {
                throw new Error("Invalid redirect URL origin or path");
            }
            const responseUrlObj = new URL(responseUrl);
            const returnedState = responseUrlObj.searchParams.get("state");
            if (returnedState !== state) {
                throw new Error("OAuth state mismatch");
            }

            const code = responseUrlObj.searchParams.get("code");
            if (!code) throw new Error("No authorization code returned.");

            const accessToken = await exchangeCodeForToken(
                code,
                redirectUri,
                verifier,
            );
            await browser.storage.local.remove([
                "oauth_verifier",
                "oauth_state",
                "oauth_expires_at",
            ]);

            // Exchange Discord access token for backend JWT
            await exchangeForBackendToken(accessToken);

            await fetchDiscordUser(true);

            return { status: "token" };
        }

        // Only the tab-based flow needs state across background restarts.
        await browser.storage.local.set({
            oauth_verifier: verifier,
            oauth_state: state,
            oauth_expires_at: Date.now() + 10 * 60_000,
        });
        const authUrl = buildAuthUrl(MOBILE_REDIRECT_URI, challenge, state);
        await browser.tabs.create({ url: authUrl });

        return { status: "pending" };
    } catch (error) {
        logger.error("Auth Error:", error);
        await browser.storage.local.remove([
            "oauth_verifier",
            "oauth_state",
            "oauth_expires_at",
        ]);
        return {
            status: "failed",
            error: error instanceof Error ? error.message : "Auth Error",
        };
    }
}

async function exchangeCodeForToken(
    code: string,
    redirectUri: string,
    verifier: string,
) {
    const body = new URLSearchParams({
        client_id: APPLICATION_ID,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        code_verifier: verifier,
    });

    const res = await fetch("https://discord.com/api/oauth2/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
    });

    const data = await res.json();
    if (data.access_token) {
        const expiresAt = Date.now() + data.expires_in * 1000;
        await browser.storage.local.set({
            discord_token: data.access_token,
            discord_refresh_token: data.refresh_token,
            discord_token_expires_at: expiresAt,
        });
        return data.access_token;
    }
    throw new Error("Failed to exchange code for token.");
}
export async function processLocalhostRedirect(
    urlStr: string,
): Promise<{ success: boolean; token?: string; error?: string }> {
    try {
        const url = new URL(urlStr);

        const expected = new URL(MOBILE_REDIRECT_URI);
        const session = await browser.storage.local.get([
            "oauth_state",
            "oauth_verifier",
            "oauth_expires_at",
        ]);
        if (
            url.origin !== expected.origin ||
            url.pathname !== expected.pathname ||
            !session.oauth_state ||
            url.searchParams.get("state") !== session.oauth_state
        ) {
            return {
                success: false,
                error: "OAuth state mismatch. Please try logging in again.",
            };
        }
        if (
            typeof session.oauth_expires_at !== "number" ||
            Date.now() >= session.oauth_expires_at ||
            url.searchParams.has("error")
        ) {
            await browser.storage.local.remove([
                "oauth_verifier",
                "oauth_state",
                "oauth_expires_at",
            ]);
            return {
                success: false,
                error: "Authorization expired or cancelled. Please try again.",
            };
        }

        const code = url.searchParams.get("code");
        if (!code) {
            await browser.storage.local.remove([
                "oauth_verifier",
                "oauth_state",
                "oauth_expires_at",
            ]);
            return {
                success: false,
                error: "No authorization code was returned.",
            };
        }

        const verifier = session.oauth_verifier;

        if (!verifier || typeof verifier !== "string") {
            await browser.storage.local.remove([
                "oauth_verifier",
                "oauth_state",
                "oauth_expires_at",
            ]);
            return {
                success: false,
                error: "Session verifier lost. Please try logging in again.",
            };
        }

        const accessToken = await exchangeCodeForToken(
            code,
            MOBILE_REDIRECT_URI,
            verifier,
        );
        await browser.storage.local.remove([
            "oauth_verifier",
            "oauth_state",
            "oauth_expires_at",
        ]);

        // Exchange Discord access token for backend JWT
        await exchangeForBackendToken(accessToken);

        await fetchDiscordUser(true);

        return { success: true, token: accessToken };
    } catch (e) {
        logger.error("Mobile Exchange Error:", e);
        await browser.storage.local.remove([
            "oauth_verifier",
            "oauth_state",
            "oauth_expires_at",
        ]);
        const message =
            e instanceof Error
                ? e.message
                : "Failed to exchange authorization code.";
        return { success: false, error: message };
    }
}
