import { logger } from "@/lib/logger";

let pending: Promise<number> | undefined;

export function reinjectContentScripts() {
    pending ??= inject().finally(() => {
        pending = undefined;
    });
    return pending;
}

async function inject() {
    let refreshed = 0;
    const { content_scripts: contentScripts = [] } =
        browser.runtime.getManifest();

    for (const cs of contentScripts) {
        if (!cs.js?.length || !cs.matches?.length) continue;

        const tabs = await browser.tabs.query({ url: cs.matches });

        const injectableTabs = tabs.filter(
            (tab): tab is typeof tab & { id: number } =>
                typeof tab.id === "number" && !tab.discarded,
        );

        const results = await Promise.allSettled(
            injectableTabs.map((tab) =>
                browser.scripting.executeScript({
                    target: {
                        tabId: tab.id,
                        allFrames: cs.all_frames ?? false,
                    },
                    files: cs.js as never,
                }),
            ),
        );

        for (const [index, result] of results.entries()) {
            const tab = injectableTabs[index];
            if (
                result.status === "fulfilled" &&
                cs.js.includes("content-scripts/content.js")
            )
                refreshed++;
            if (result.status === "rejected") {
                logger.warn(
                    "[reinject] Failed for tab:",
                    tab?.id,
                    result.reason,
                );
            }
        }
    }
    return refreshed;
}
