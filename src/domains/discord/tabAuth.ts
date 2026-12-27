import { DISCORD_LOGIN_MS, LOGIN_EXPIRED } from "@/shared/constants";
import { logger } from "@/shared/logger";
import { recoverBackendSession } from "./backendSession";
import { fetchDiscordUser } from "./profile";
import {
    exchangeCodeForToken,
    OAUTH_KEYS,
    persistDiscordCredentials,
} from "./tokens";

const ALARM = "discord_login_timeout";
const CANCELLED = "Discord sign-in was cancelled. You can try again.";
export const TAB_REDIRECT_URI = "https://anikehai.app/auth";

// Vercel redirects to www, but Discord requires the original URI for token exchange.
const landingUri = "https://www.anikehai.app/auth";

function isCallback(url: URL) {
    const path = url.origin + url.pathname;
    return (
        !url.username &&
        !url.password &&
        (path === TAB_REDIRECT_URI || path === landingUri)
    );
}

type Attempt = {
    tabId: number;
    state: string;
    verifier: string;
    expiresAt: number;
    exchanging?: boolean;
};

let active: Attempt | undefined;
let queue = Promise.resolve();

// Tab events may arrive before tabs.create resolves. Keep network requests outside this queue.
function update(operation: () => Promise<void>) {
    const task = queue.then(operation);
    queue = task.catch(() =>
        logger.warn("[auth] Could not update Discord sign-in"),
    );
    return task;
}

async function finish(error?: string) {
    const attempt = active;
    active = undefined;
    await browser.storage.local.remove(OAUTH_KEYS);
    await browser.alarms.clear(ALARM);
    if (error) await browser.storage.local.set({ auth_error: error });
    if (!attempt) return;

    // The user may have navigated the tab somewhere else while Discord replied.
    const tab = await browser.tabs.get(attempt.tabId).catch(() => null);
    if (!tab?.url) return;
    const url = new URL(tab.url);
    if (url.searchParams.get("state") !== attempt.state) return;
    if (
        isCallback(url) ||
        (url.origin === "https://discord.com" &&
            url.pathname === "/oauth2/authorize")
    )
        await browser.tabs.remove(attempt.tabId).catch(() => {});
}

export function openAuthTab(url: string, state: string, verifier: string) {
    return update(async () => {
        if (active && active.expiresAt > Date.now()) {
            const tab = await browser.tabs
                .update(active.tabId, { active: true })
                .catch(() => null);
            if (tab) return;
        }
        if (active) await finish();
        const { id } = await browser.tabs.create({ url });
        if (id === undefined)
            throw new Error("Could not open Discord sign-in.");
        const expiresAt = Date.now() + DISCORD_LOGIN_MS;
        active = { tabId: id, state, verifier, expiresAt };
        try {
            await browser.storage.local.set({
                oauth_tab_id: id,
                oauth_redirect_uri: TAB_REDIRECT_URI,
                oauth_state: state,
                oauth_verifier: verifier,
                oauth_expires_at: expiresAt,
            });
            await browser.alarms.create(ALARM, { when: expiresAt });
        } catch (error) {
            await finish();
            throw error;
        }
    });
}

export function cancelAuthTab(tabId: number) {
    return update(async () => {
        if (active && active.tabId === tabId) await finish(CANCELLED);
    });
}

async function exchange(
    attempt: Attempt,
    code: string,
    connected: () => Promise<void>,
) {
    try {
        const token = await exchangeCodeForToken(
            code,
            TAB_REDIRECT_URI,
            attempt.verifier,
        );
        let signedIn = false;
        await update(async () => {
            if (active !== attempt) return;
            const { oauth_state } =
                await browser.storage.local.get("oauth_state");
            if (oauth_state !== attempt.state) return finish();
            if (Date.now() >= attempt.expiresAt) return finish(LOGIN_EXPIRED);
            await persistDiscordCredentials(token);
            await finish();
            signedIn = true;
        });
        if (!signedIn) return;
    } catch {
        await update(async () => {
            if (active === attempt)
                await finish("Discord sign-in failed. Please try again.");
        });
        return;
    }
    await recoverBackendSession();
    await fetchDiscordUser(true);
    await connected();
}

async function handleRedirect(
    tabId: number,
    url: URL,
    connected: () => Promise<void>,
) {
    if (
        !active ||
        active.tabId !== tabId ||
        active.exchanging ||
        !isCallback(url) ||
        url.searchParams.get("state") !== active.state
    )
        return;
    if (Date.now() >= active.expiresAt) return finish(LOGIN_EXPIRED);
    if (url.searchParams.has("error")) return finish(CANCELLED);
    const code = url.searchParams.get("code");
    if (!code)
        return finish(
            "Discord returned no authorization code. Please try again.",
        );
    active.exchanging = true;
    void exchange(active, code, connected).catch(() =>
        logger.warn("[auth] Could not finish Discord connection"),
    );
}

export function setupTabAuth(connected: () => Promise<void>) {
    browser.tabs.onRemoved.addListener((id) => void cancelAuthTab(id));
    browser.tabs.onUpdated.addListener((id, change, tab) => {
        const url = change.url ?? tab.url;
        if (url?.startsWith(TAB_REDIRECT_URI) || url?.startsWith(landingUri))
            void update(() => handleRedirect(id, new URL(url), connected));
    });
    browser.alarms.onAlarm.addListener(({ name }) => {
        if (name !== ALARM) return;
        void update(async () => {
            if (active && Date.now() >= active.expiresAt)
                await finish(LOGIN_EXPIRED);
        });
    });
    void update(async () => {
        const {
            oauth_tab_id: tabId,
            oauth_redirect_uri: redirectUri,
            oauth_state: state,
            oauth_verifier: verifier,
            oauth_expires_at: expiresAt,
        } = await browser.storage.local.get(OAUTH_KEYS);
        if (!state && !verifier && tabId === undefined) return;
        if (
            redirectUri !== TAB_REDIRECT_URI ||
            typeof tabId !== "number" ||
            typeof state !== "string" ||
            !state ||
            typeof verifier !== "string" ||
            !verifier ||
            typeof expiresAt !== "number" ||
            !Number.isFinite(expiresAt) ||
            Date.now() >= expiresAt
        )
            return finish(LOGIN_EXPIRED);
        const tab = await browser.tabs.get(tabId).catch(() => null);
        if (!tab) return finish(CANCELLED);
        active = { tabId, state, verifier, expiresAt };
        await browser.alarms.create(ALARM, { when: expiresAt });
        if (tab.url) await handleRedirect(tabId, new URL(tab.url), connected);
    });
}
