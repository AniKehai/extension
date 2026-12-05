import { browser } from "wxt/browser";
import { strategyByKey } from "@/domains/scraper";
import { logger } from "@/shared/logger";
import { hasDomainPermission } from "./permissions";

const CUSTOM_DOMAIN_SCRIPT_ID = "anikehai-custom-domains";

async function getManifestContentScripts(): Promise<
    Array<{ js?: string[]; all_frames?: boolean; matches?: string[] }>
> {
    const { content_scripts: contentScripts = [] } =
        browser.runtime.getManifest();
    return contentScripts;
}

let syncMutex: Promise<void> = Promise.resolve();

export async function syncCustomDomainScripts(
    domains: Record<string, string>,
): Promise<void> {
    const currentSync = (async () => {
        // Wait for any in-flight sync to complete
        await syncMutex;

        const permittedDomains: Array<{ domain: string; siteKey: string }> = [];

        for (const [domain, siteKey] of Object.entries(domains)) {
            if (!strategyByKey[siteKey]) continue;

            const hasPermission = await hasDomainPermission(domain);
            if (hasPermission) {
                permittedDomains.push({ domain, siteKey });
            }
        }

        try {
            await browser.scripting.unregisterContentScripts({
                ids: [CUSTOM_DOMAIN_SCRIPT_ID],
            });
        } catch {
            // Ignore errors if unregister fails (e.g., script not registered)
        }

        if (permittedDomains.length === 0) {
            return;
        }

        const contentScripts = await getManifestContentScripts();
        const jsPaths: string[] = [];
        let allFrames = false;

        for (const cs of contentScripts) {
            if (cs.js?.length) {
                jsPaths.push(...cs.js);
            }
            if (cs.all_frames) {
                allFrames = true;
            }
        }

        const matches = permittedDomains.map(
            ({ domain }) =>
                `*://*.${domain.toLowerCase().replace(/^www\./, "")}/*`,
        );

        await browser.scripting.registerContentScripts([
            {
                id: CUSTOM_DOMAIN_SCRIPT_ID,
                matches,
                js: jsPaths,
                allFrames,
                runAt: "document_idle",
            },
        ]);

        for (const { domain } of permittedDomains) {
            const cleanDomain = domain.toLowerCase().replace(/^www\./, "");
            const tabs = await browser.tabs.query({
                url: `*://*.${cleanDomain}/*`,
            });
            for (const tab of tabs) {
                if (tab.id === undefined) continue;
                try {
                    await browser.scripting.executeScript({
                        target: { tabId: tab.id, allFrames: true },
                        files: jsPaths as never,
                    });
                } catch (err) {
                    logger.warn(
                        "[customDomain] Immediate inject failed:",
                        tab.url,
                        err,
                    );
                }
            }
        }
    })();

    // Chain the mutex so the next call waits for this one
    syncMutex = currentSync;
    await currentSync;
}
