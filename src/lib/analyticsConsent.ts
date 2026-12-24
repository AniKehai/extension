import { telemetryEnabled } from "./storage";
import { FIREFOX_ANALYTICS_PERMISSION } from "./utils";

const FIREFOX = import.meta.env.BROWSER === "firefox";
const STATISTICS_PERMISSION = {
    data_collection: [FIREFOX_ANALYTICS_PERMISSION],
} as Parameters<typeof browser.permissions.request>[0];

export async function browserAllowsAnalytics() {
    if (!FIREFOX) return true;
    const grants = (await browser.permissions.getAll()) as {
        data_collection?: string[];
    };
    return (
        grants.data_collection?.includes(FIREFOX_ANALYTICS_PERMISSION) === true
    );
}

export async function analyticsAllowed() {
    return (
        (await telemetryEnabled.getValue()) && (await browserAllowsAnalytics())
    );
}

export async function updateAnalytics(enabled: boolean) {
    if (!FIREFOX) {
        await telemetryEnabled.setValue(enabled);
        return;
    }

    if (!enabled) {
        // Stop reports locally even if Firefox cannot remove the grant.
        await telemetryEnabled.setValue(false);
        try {
            await browser.permissions.remove(STATISTICS_PERMISSION);
            if (!(await browserAllowsAnalytics())) return;
        } catch {
            // Firefox may leave the permission in place.
        }
        throw new Error(
            "Usage statistics are off. You can revoke the remaining permission in Firefox’s Add-ons Manager.",
        );
    }

    // Firefox requires the request to start directly from the switch click.
    if (
        !(await browser.permissions.request(STATISTICS_PERMISSION)) ||
        !(await browserAllowsAnalytics())
    ) {
        throw new Error("Firefox has not granted usage statistics permission.");
    }
    await telemetryEnabled.setValue(true);
}
