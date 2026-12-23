import { APPLICATION_ID } from "@/shared/constants";
import { logger } from "@/shared/logger";

async function registerExternalAsset(url: string): Promise<string | null> {
    const storage = await browser.storage.local.get("discord_token");
    const token =
        typeof storage.discord_token === "string"
            ? storage.discord_token
            : null;

    if (!token) return null;

    const res = await fetch(
        `https://discord.com/api/v10/applications/${APPLICATION_ID}/external-assets`,
        {
            signal: AbortSignal.timeout(5000),
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ urls: [url] }),
        },
    );

    if (!res.ok) {
        logger.error("[ExternalAssets] failed:", res.status);
        return null;
    }

    const data = await res.json();
    const path = data?.[0]?.external_asset_path;
    return path ? `mp:${path}` : null;
}

const assetCache = new Map<string, string>();
const retryAt = new Map<string, number>();
const retryDelay = 60_000;

export async function getLargeImageKey(
    coverUrl: string,
): Promise<string | undefined> {
    const cached = assetCache.get(coverUrl);
    if (cached) return cached;

    if ((retryAt.get(coverUrl) ?? 0) > Date.now())
        return getAppAssetId("default_cover");
    const key = await registerExternalAsset(coverUrl).catch(
        (error: unknown) => {
            logger.warn("[ExternalAssets] using default cover", error);
            return null;
        },
    );
    if (key) {
        retryAt.delete(coverUrl);
        if (assetCache.size >= 128) {
            const oldest = assetCache.keys().next().value;
            if (oldest) assetCache.delete(oldest);
        }
        assetCache.set(coverUrl, key);
        return key;
    }

    for (const [url, until] of retryAt) {
        if (until <= Date.now()) retryAt.delete(url);
    }
    retryAt.set(coverUrl, Date.now() + retryDelay);
    return getAppAssetId("default_cover");
}

let retryListAt = 0;
let appAssetIds: Map<string, string> | null = null;

export async function getAppAssetId(name: string): Promise<string | undefined> {
    if (!appAssetIds) {
        if (Date.now() < retryListAt) return undefined;
        retryListAt = Date.now() + retryDelay;
        try {
            const res = await fetch(
                `https://discord.com/api/v10/oauth2/applications/${APPLICATION_ID}/assets`,
                { signal: AbortSignal.timeout(5000) },
            );
            if (!res.ok) {
                logger.error("[Assets] list failed:", res.status);
                return undefined;
            }
            const list: { id: string; name: string }[] = await res.json();
            appAssetIds = new Map(list.map((a) => [a.name, a.id]));
        } catch (e) {
            logger.error("[Assets] list error:", e);
            return undefined;
        }
    }
    return appAssetIds.get(name);
}
