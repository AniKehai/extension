import {
    APPLICATION_ID,
    DISCORD_LOGIN_MS,
    LOGIN_EXPIRED,
} from "@/shared/constants";
import { logger } from "@/shared/logger";
import type { LoginResponse } from "@/shared/types";
import { withTimeout } from "@/shared/withTimeout";
import { fetchDiscordUser } from "./profile";
import { openAuthTab, TAB_REDIRECT_URI } from "./tabAuth";
import { exchangeCodeForToken, OAUTH_KEYS, storeDiscordToken } from "./tokens";

function base64Url(bytes: Uint8Array | ArrayBuffer) {
    return btoa(String.fromCharCode(...new Uint8Array(bytes)))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
}

function randomNonce() {
    return base64Url(crypto.getRandomValues(new Uint8Array(32)));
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

let login: Promise<LoginResponse> | undefined;

export function loginWithDiscord() {
    login ??= authorize().finally(() => {
        login = undefined;
    });
    return login;
}

async function authorize(): Promise<LoginResponse> {
    try {
        const verifier = randomNonce();
        const challenge = await generateCodeChallenge(verifier);
        const state = randomNonce();

        const hasLaunchWebAuthFlow =
            typeof browser?.identity?.getRedirectURL === "function" &&
            typeof browser?.identity?.launchWebAuthFlow === "function";

        if (hasLaunchWebAuthFlow) {
            const redirectUri = browser.identity.getRedirectURL();
            const authUrl = buildAuthUrl(redirectUri, challenge, state);

            const expiresAt = Date.now() + DISCORD_LOGIN_MS;
            const responseUrl = await withTimeout(
                browser.identity.launchWebAuthFlow({
                    url: authUrl,
                    interactive: true,
                }),
                DISCORD_LOGIN_MS,
                LOGIN_EXPIRED,
            );
            if (Date.now() >= expiresAt) throw new Error(LOGIN_EXPIRED);

            if (!responseUrl) throw new Error("No response url generated.");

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

            const token = await exchangeCodeForToken(
                code,
                redirectUri,
                verifier,
            );
            if (Date.now() >= expiresAt) throw new Error(LOGIN_EXPIRED);
            await storeDiscordToken(token);
            await browser.storage.local.remove(OAUTH_KEYS);

            await fetchDiscordUser(true);

            return { status: "token" };
        }

        const authUrl = buildAuthUrl(TAB_REDIRECT_URI, challenge, state);
        await openAuthTab(authUrl, state, verifier);
        return { status: "pending" };
    } catch (error) {
        logger.error("Auth Error:", error);
        return {
            status: "failed",
            error: error instanceof Error ? error.message : "Auth Error",
        };
    }
}
