/**
 * Telemetry Event Builders
 * Anonymous events: install, update, session_ping, site_usage
 * NO PII - only siteKey, utcHour, browser, extVersion
 */

import { installId } from "@/shared/storage";

export type TelemetryEventType =
    | "install"
    | "update"
    | "session_ping"
    | "site_usage";

export interface TelemetryEvent {
    type: TelemetryEventType;
    site_key?: string;
    utc_hour: number;
    browser: string;
    ext_version: string;
}

function getBrowser(): string {
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes("firefox")) return "firefox";
    if (ua.includes("edg")) return "edge";
    return "chrome";
}

function getExtensionVersion(): string {
    return browser.runtime.getManifest().version;
}

function getUtcHour(): number {
    return new Date().getUTCHours();
}

async function _getInstallId(): Promise<string> {
    return installId.getValue();
}

/**
 * Build install event (fired once on first run)
 */
export async function buildInstallEvent(): Promise<TelemetryEvent> {
    return {
        type: "install",
        utc_hour: getUtcHour(),
        browser: getBrowser(),
        ext_version: getExtensionVersion(),
    };
}

/**
 * Build update event (fired on extension update)
 */
export async function buildUpdateEvent(): Promise<TelemetryEvent> {
    return {
        type: "update",
        utc_hour: getUtcHour(),
        browser: getBrowser(),
        ext_version: getExtensionVersion(),
    };
}

/**
 * Build session ping event (fired periodically)
 */
export async function buildSessionPingEvent(
    siteKey?: string,
): Promise<TelemetryEvent> {
    return {
        type: "session_ping",
        site_key: siteKey,
        utc_hour: getUtcHour(),
        browser: getBrowser(),
        ext_version: getExtensionVersion(),
    };
}

/**
 * Build site usage event (fired when user visits a supported site)
 */
export async function buildSiteUsageEvent(
    siteKey: string,
): Promise<TelemetryEvent> {
    return {
        type: "site_usage",
        site_key: siteKey,
        utc_hour: getUtcHour(),
        browser: getBrowser(),
        ext_version: getExtensionVersion(),
    };
}

/**
 * Error aggregate for deduplicated error reporting
 */
export interface ErrorAggregate {
    fingerprint: string;
    entrypoint: "background" | "content" | "popup" | "welcome" | "changelog";
    site_key?: string;
    action: string;
    message: string;
    stack_sample?: string;
    ext_version: string;
}

/**
 * Generate fingerprint for error deduplication
 */
export function generateErrorFingerprint(
    entrypoint: ErrorAggregate["entrypoint"],
    siteKey: string | undefined,
    action: string,
    message: string,
    stackSample: string | undefined,
): string {
    const parts = [
        entrypoint,
        siteKey ?? "none",
        action,
        message,
        stackSample?.slice(0, 500) ?? "none",
    ];
    return parts.join(":");
}

/**
 * Build error aggregate from caught error
 */
export function buildErrorAggregate(
    entrypoint: ErrorAggregate["entrypoint"],
    siteKey: string | undefined,
    action: string,
    error: unknown,
): ErrorAggregate {
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;
    const stackSample = stack?.slice(0, 500);

    return {
        fingerprint: generateErrorFingerprint(
            entrypoint,
            siteKey,
            action,
            message,
            stackSample,
        ),
        entrypoint,
        site_key: siteKey,
        action,
        message,
        stack_sample: stackSample,
        ext_version: getExtensionVersion(),
    };
}
