import { telemetryEnabled } from "./storage";

const FIREFOX = import.meta.env.BROWSER === "firefox";
const CATEGORY = "technicalAndInteraction";

export async function browserAllowsAnalytics() {
    if (!FIREFOX) return true;
    const grants = (await browser.permissions.getAll()) as {
        data_collection?: string[];
    };
    return grants.data_collection?.includes(CATEGORY) === true;
}

export async function analyticsAllowed() {
    return (
        (await telemetryEnabled.getValue()) && (await browserAllowsAnalytics())
    );
}

export async function updateAnalytics(enabled: boolean) {
    if (enabled && FIREFOX) {
        // Request directly in the user gesture. Older Firefox releases may
        // not support this permission, in which case leave analytics off.
        const request = { data_collection: [CATEGORY] } as Parameters<
            typeof browser.permissions.request
        >[0];
        if (
            !(await browser.permissions.request(request)) ||
            !(await browserAllowsAnalytics())
        ) {
            throw new Error(
                "Firefox has not granted usage statistics permission.",
            );
        }
    }
    await telemetryEnabled.setValue(enabled);
}
