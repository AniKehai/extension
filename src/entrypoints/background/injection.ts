import { logger } from "@/shared/logger";

export async function reinjectContentScripts() {
    let refreshed = 0;
    const { content_scripts: contentScripts = [] } =
        browser.runtime.getManifest();

    for (const cs of contentScripts) {
        if (!cs.js?.length || !cs.matches?.length) continue;

        const tabs = await browser.tabs.query({ url: cs.matches });

        // Filter tabs first to ensure index alignment with Promise.allSettled results
        const injectableTabs = tabs.filter(
            (tab): tab is typeof tab & { id: number } =>
                typeof tab.id === "number" && !tab.discarded,
        );

        // Use Promise.allSettled to continue even if individual injections fail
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
            if (result.status === "fulfilled") refreshed++;
            if (result.status === "rejected") {
                logger.warn(
                    "[reinject] Failed for tab:",
                    tab?.url,
                    result.reason,
                );
            }
        }
    }
    return refreshed;
}
