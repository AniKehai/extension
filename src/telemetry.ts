import { analyticsAllowed } from "@/shared/analyticsConsent";
import { ApiError, apiClient } from "@/shared/api";
import { logger } from "@/shared/logger";
import { installId } from "@/shared/storage";
import { getExtensionVersion } from "@/shared/version";

let pending: Promise<void> | undefined;

export function sendAnalyticsPing(): Promise<void> {
    pending ??= ping()
        .catch((error: unknown) => logger.warn("[analytics] skipped", error))
        .finally(() => {
            pending = undefined;
        });
    return pending;
}

async function ping() {
    if (!(await analyticsAllowed()) || globalThis.navigator?.onLine === false)
        return;
    const day = new Date().toISOString().slice(0, 10);
    const { analytics_day, analytics_retry_at } =
        await browser.storage.local.get([
            "analytics_day",
            "analytics_retry_at",
        ]);
    if (
        analytics_day === day ||
        (typeof analytics_retry_at === "number" &&
            analytics_retry_at > Date.now())
    )
        return;
    let id = await installId.getValue();
    if (!id) {
        id = crypto.randomUUID();
        await installId.setValue(id);
    }
    if (!(await analyticsAllowed())) return;
    // Bound retries even if the browser shuts down while sending.
    await browser.storage.local.set({
        analytics_retry_at: Date.now() + 3600000,
    });
    try {
        if (!(await analyticsAllowed())) return;
        await apiClient.sendAnalyticsPing({
            installId: id,
            browser: /firefox/i.test(navigator.userAgent)
                ? "firefox"
                : /edg/i.test(navigator.userAgent)
                  ? "edge"
                  : "chrome",
            extensionVersion: getExtensionVersion(),
            os: navigator.platform,
        });
        await browser.storage.local.set({
            analytics_day: day,
            analytics_retry_at: 0,
        });
    } catch (error) {
        if (error instanceof ApiError && error.retryAfterMs > 3600000)
            await browser.storage.local.set({
                analytics_retry_at: Date.now() + error.retryAfterMs,
            });
        throw error;
    }
}
