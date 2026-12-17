import { telemetryEnabled } from "./storage/preferences";

const firefox = import.meta.env.BROWSER === "firefox";
const category = "technicalAndInteraction";

export async function browserAllowsAnalytics() {
    if (!firefox) return true;
    const grants = (await browser.permissions.getAll()) as {
        data_collection?: string[];
    };
    return grants.data_collection?.includes(category) === true;
}

export async function analyticsAllowed() {
    return (
        (await telemetryEnabled.getValue()) && (await browserAllowsAnalytics())
    );
}

export async function updateAnalytics(enabled: boolean) {
    if (enabled && firefox) {
        // Request directly in the user gesture. Older Firefox releases may
        // not support this permission, in which case leave analytics off.
        const request = { data_collection: [category] } as Parameters<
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
