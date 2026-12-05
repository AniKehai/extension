/**
 * Entrypoint names for telemetry routing and tagging.
 */
export type EntrypointName = "background" | "content" | "popup" | "welcome";

/**
 * Serialized error shape sent to Sentry.
 */
export interface SerializedError {
    name: string;
    message: string;
    stack?: string;
}

/**
 * Extension breadcrumb for contextual error tracking.
 */
export interface ExtensionBreadcrumb {
    timestamp: number;
    entrypoint: EntrypointName;
    category: string;
    level: "debug" | "info" | "warning" | "error";
    message: string;
    data?: Record<string, string | number | boolean>;
}

/**
 * Context attached to every error report.
 */
export interface ErrorContext {
    entrypoint: EntrypointName;
    site?: string;
    action: string;
    extra?: Record<string, unknown>;
}

/**
 * Maximum length for sanitized string values.
 */
const MAX_VALUE_LENGTH = 200;

/**
 * Keys that indicate PII and should be redacted.
 */
const PII_KEY_PATTERNS = [
    /token/i,
    /secret/i,
    /password/i,
    /userId/i,
    /username/i,
    /discord/i,
    /title/i,
    /anime/i,
    /url/i,
    /href/i,
    /query/i,
];

/**
 * Site key patterns for URL sanitization.
 */
const KNOWN_SITE_KEYS = [
    "anikoto",
    "anilist",
    "animepahe",
    "animepahev2",
    "animeworld",
    "aniwave",
    "goat",
    "hianime",
    "kaal",
    "miruro",
    "mirurov2",
    "monkey",
    "yugen",
    "zoro",
];

/**
 * Check if a key matches PII patterns.
 */
function isPiiKey(key: string): boolean {
    return PII_KEY_PATTERNS.some((pattern) => pattern.test(key));
}

/**
 * Sanitize a single value to safe primitive, truncating to max length.
 */
function sanitizeValue(value: unknown): string | number | boolean | null {
    if (value === null || value === undefined) return null;
    if (typeof value === "string") {
        return value.length > MAX_VALUE_LENGTH
            ? `${value.slice(0, MAX_VALUE_LENGTH)}...`
            : value;
    }
    if (typeof value === "number" || typeof value === "boolean") {
        return value;
    }
    // For objects/arrays, stringify and truncate
    try {
        const str = JSON.stringify(value);
        return str.length > MAX_VALUE_LENGTH
            ? `${str.slice(0, MAX_VALUE_LENGTH)}...`
            : str;
    } catch {
        return "[unserializable]";
    }
}

/**
 * Sanitize a URL to extract only the site key or redact it.
 */
function sanitizeUrl(url: string): string {
    try {
        const parsed = new URL(url);
        const hostname = parsed.hostname.toLowerCase();

        // Try to match known site keys
        for (const siteKey of KNOWN_SITE_KEYS) {
            if (hostname.includes(siteKey)) {
                return siteKey;
            }
        }
        // Return redacted if no known site key
        return "[redacted-url]";
    } catch {
        return "[redacted-url]";
    }
}

/**
 * Deep sanitize an object, redacting PII keys and sanitizing values.
 */
function sanitizeObject(
    obj: Record<string, unknown>,
    seen = new WeakSet<object>(),
): Record<string, string | number | boolean> {
    if (obj === null || obj === undefined) return {};
    if (seen.has(obj)) return { "[circular]": true };
    seen.add(obj);

    const result: Record<string, string | number | boolean> = {};
    for (const [key, value] of Object.entries(obj)) {
        if (isPiiKey(key)) {
            result[key] = "[redacted]";
            continue;
        }
        if (value && typeof value === "object") {
            if (Array.isArray(value)) {
                result[key] = value
                    .map((v) => sanitizeValue(v))
                    .join(", ") as unknown as string;
            } else {
                // Check if it's a URL-like object with href
                if (
                    value !== null &&
                    "href" in value &&
                    typeof (value as { href?: unknown }).href === "string"
                ) {
                    result[key] = sanitizeUrl((value as { href: string }).href);
                } else {
                    const nested = sanitizeObject(
                        value as Record<string, unknown>,
                        seen,
                    );
                    // Flatten nested object with prefix
                    for (const [nestedKey, nestedValue] of Object.entries(
                        nested,
                    )) {
                        result[`${key}.${nestedKey}`] = nestedValue;
                    }
                }
            }
        } else if (typeof value === "string") {
            if (value.startsWith("http")) {
                result[key] = sanitizeUrl(value);
            } else {
                const sanitized = sanitizeValue(value);
                result[key] = sanitized ?? "[null]";
            }
        } else {
            const sanitized = sanitizeValue(value);
            result[key] = sanitized ?? "[null]";
        }
    }
    return result;
}

/**
 * Sanitize arbitrary telemetry data for breadcrumbs and error context.
 */
export function sanitizeTelemetryData(
    data?: Record<string, unknown>,
): Record<string, string | number | boolean> | undefined {
    if (!data) return undefined;
    return sanitizeObject(data);
}

/**
 * Sanitize error message to strip potential PII.
 */
export function sanitizeErrorMessage(message: string): string {
    // Redact URLs in error messages
    let sanitized = message.replace(/https?:\/\/[^\s]+/g, "[redacted-url]");
    // Redact potential tokens/secrets
    sanitized = sanitized.replace(
        /(token|secret|password|api[_-]?key)["\s:=]+[^\s,"}]+/gi,
        "$1=[redacted]",
    );
    return sanitized;
}

/**
 * Normalize any error-like value to a SerializedError.
 */
export function normalizeError(err: unknown): SerializedError {
    if (err instanceof Error) {
        return {
            name: err.name,
            message: sanitizeErrorMessage(err.message),
            stack: err.stack,
        };
    }
    if (typeof err === "string") {
        return {
            name: "Error",
            message: sanitizeErrorMessage(err),
        };
    }
    if (err && typeof err === "object") {
        const obj = err as Record<string, unknown>;
        const name = typeof obj.name === "string" ? obj.name : "Error";
        const message =
            typeof obj.message === "string" ? obj.message : String(err);
        const stack = typeof obj.stack === "string" ? obj.stack : undefined;
        return {
            name,
            message: sanitizeErrorMessage(message),
            stack,
        };
    }
    return {
        name: "Error",
        message: sanitizeErrorMessage(String(err)),
    };
}

/**
 * Check if an error is an expected/ignorable extension lifecycle error.
 */
export function isIgnorableExtensionError(err: unknown): boolean {
    if (!err) return false;
    const message = err instanceof Error ? err.message : String(err);
    const ignorablePatterns = [
        "Extension context invalidated",
        "Receiving end does not exist",
        "Could not establish connection. Receiving end does not exist",
        "The message port closed before a response was received",
        "Attempting to use a disconnected port object",
    ];
    return ignorablePatterns.some((pattern) => message.includes(pattern));
}

/**
 * Synchronous execution guard with error reporting.
 */
export function guardSync<T>(
    context: ErrorContext,
    fn: () => T,
): T | undefined {
    try {
        return fn();
    } catch (err) {
        if (!isIgnorableExtensionError(err)) {
            reportError(err, context);
        }
        return undefined;
    }
}

/**
 * Asynchronous execution guard with error reporting.
 */
export async function guardAsync<T>(
    context: ErrorContext,
    fn: () => Promise<T>,
): Promise<T | undefined> {
    try {
        return await fn();
    } catch (err) {
        if (!isIgnorableExtensionError(err)) {
            reportError(err, context);
        }
        return undefined;
    }
}

// Local breadcrumb buffer for non-background entrypoints
const breadcrumbBuffers: Map<EntrypointName, ExtensionBreadcrumb[]> = new Map();

function getBuffer(entrypoint: EntrypointName): ExtensionBreadcrumb[] {
    let buffer = breadcrumbBuffers.get(entrypoint);
    if (!buffer) {
        buffer = [];
        breadcrumbBuffers.set(entrypoint, buffer);
    }
    return buffer;
}

const MAX_BREADCRUMBS = 40;

/**
 * Add a breadcrumb to the local buffer and forward to background.
 */
export function addBreadcrumb(breadcrumb: ExtensionBreadcrumb): void {
    const buffer = getBuffer(breadcrumb.entrypoint);
    buffer.push(breadcrumb);
    if (buffer.length > MAX_BREADCRUMBS) {
        buffer.shift();
    }

    // Forward to background
    try {
        browser.runtime
            .sendMessage({
                type: "ADD_BREADCRUMB",
                breadcrumb,
            })
            .catch(() => {
                // Swallow
            });
    } catch {
        // Swallow
    }
}

/**
 * Get recent breadcrumbs for an entrypoint (for CAPTURE_ERROR).
 */
export function getLocalBreadcrumbs(
    entrypoint: EntrypointName,
): ExtensionBreadcrumb[] {
    const buffer = getBuffer(entrypoint);
    // Return copy to prevent mutation
    return [...buffer];
}

/**
 * Clear breadcrumbs for an entrypoint (e.g., when telemetryEnabled becomes false).
 */
export function clearLocalBreadcrumbs(entrypoint: EntrypointName): void {
    breadcrumbBuffers.delete(entrypoint);
}

/**
 * Payload for captured error sent to background sink.
 */
export interface CapturedErrorPayload {
    error: unknown;
    entrypoint: EntrypointName;
    site?: string;
    action: string;
    extra?: Record<string, unknown>;
    recentBreadcrumbs?: ExtensionBreadcrumb[];
}

/**
 * Background error sink function type - matches captureBackgroundError signature.
 */
export type BackgroundErrorSink = (
    error: unknown,
    context: ErrorContext,
    recentBreadcrumbs?: ExtensionBreadcrumb[],
) => void;

let backgroundErrorSink: BackgroundErrorSink | null = null;

/**
 * Register the background error sink.
 * Called from background entrypoint after Sentry initialization.
 */
export function registerBackgroundErrorSink(sink: BackgroundErrorSink): void {
    backgroundErrorSink = sink;
}

/**
 * Report an error to Sentry via background or directly if in background.
 */
export function reportError(err: unknown, context: ErrorContext): void {
    const serialized = normalizeError(err);
    const sanitizedExtra = context.extra
        ? sanitizeTelemetryData(context.extra)
        : undefined;

    const errorContext: ErrorContext = {
        ...context,
        extra: sanitizedExtra,
    };

    // Check if we're in the background (MV3 service worker)
    const isBackground =
        typeof browser !== "undefined" &&
        browser.runtime?.getManifest?.() !== undefined &&
        "service_worker" in (browser.runtime.getManifest().background ?? {});

    if (isBackground && backgroundErrorSink) {
        // Direct call via registered sink (no dynamic import)
        backgroundErrorSink(
            err,
            errorContext,
            getLocalBreadcrumbs(context.entrypoint),
        );
    } else {
        // Forward to background via runtime message
        try {
            browser.runtime
                .sendMessage({
                    type: "CAPTURE_ERROR",
                    error: serialized,
                    context: errorContext,
                    recentBreadcrumbs: getLocalBreadcrumbs(context.entrypoint),
                })
                .catch(() => {
                    // Swallow send failures (background may be waking/reloading)
                });
        } catch {
            // Swallow send failures
        }
    }
}
