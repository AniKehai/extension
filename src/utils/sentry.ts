import type { ErrorEvent } from "@sentry/browser";

type TransportRequest = { body: string | Uint8Array };

import { BrowserClient, getDefaultIntegrations, Scope } from "@sentry/browser";
import { logger } from "@/shared/logger";
import { telemetryEnabled } from "@/shared/storage";
import type {
    EntrypointName,
    ErrorContext,
    ExtensionBreadcrumb,
} from "@/shared/types";

const DSN = import.meta.env.WXT_SENTRY_DSN;

if (!DSN) {
    logger.log("[sentry] WXT_SENTRY_DSN is not set — Sentry will no-op");
}

let client: BrowserClient | null = null;
let backgroundScope: Scope | null = null;

// In-memory breadcrumb buffer (max 80 items)
const BREADCRUMB_BUFFER_MAX = 80;
const breadcrumbBuffer: ExtensionBreadcrumb[] = [];

// 60-second deduplication map
const DEDUP_WINDOW_MS = 60_000;
const deduplicationMap = new Map<string, number>();

// Telemetry enabled state (cached)
let telemetryEnabledState = true;

/**
 * Initialize Sentry - ONLY in background entrypoint.
 */
export async function initSentry(): Promise<void> {
    if (!DSN) return;

    // Load persisted telemetry opt-out state before registering watcher
    try {
        const stored = await telemetryEnabled.getValue();
        telemetryEnabledState = stored ?? true;
    } catch {
        telemetryEnabledState = true;
    }

    logger.log("[sentry] Initializing background Sentry client");

    // Filter out default integrations that hook into global window/fetch/console
    const integrations = getDefaultIntegrations({}).filter(
        (integration) =>
            integration.name !== "GlobalHandlers" &&
            integration.name !== "BrowserApiErrors" &&
            integration.name !== "Breadcrumbs" &&
            integration.name !== "HttpClient",
    );

    client = new BrowserClient({
        dsn: DSN as string,
        integrations,
        transport: (options: {
            url: string;
            headers?: Record<string, string>;
        }) => ({
            send: async (request: TransportRequest) => {
                try {
                    // request.body is already serialized by Sentry (string or Uint8Array)
                    const body: BodyInit =
                        request.body instanceof Uint8Array
                            ? new Blob([new Uint8Array(request.body)], {
                                  type: "application/octet-stream",
                              })
                            : request.body;
                    const response = await fetch(options.url, {
                        method: "POST",
                        body,
                        keepalive: true,
                    });
                    logger.log(
                        "[sentry] Transport response status:",
                        response.status,
                    );
                    return {
                        status: response.status,
                        headers: response.headers,
                    };
                } catch (err) {
                    logger.warn("[sentry] Transport fetch failed", {
                        reason: err instanceof Error ? err.message : "unknown",
                    });
                    return { status: 0, headers: {} };
                }
            },
            flush: () => Promise.resolve(true),
        }),
        beforeSend: (event: ErrorEvent) => {
            // Additional PII stripping in beforeSend
            if (event.request?.url) {
                try {
                    event.request.url = new URL(event.request.url).origin;
                } catch {
                    // ignore malformed URLs
                }
            }
            return event;
        },
    } as unknown as ConstructorParameters<typeof BrowserClient>[0]);

    backgroundScope = new Scope();
    backgroundScope.setTag("entrypoint", "background");
    backgroundScope.setTag(
        "extension_version",
        browser.runtime.getManifest().version,
    );
    backgroundScope.setTag(
        "browser_target",
        import.meta.env.BROWSER || "unknown",
    );

    // Listen for telemetryEnabled changes
    telemetryEnabled.watch((enabled) => {
        telemetryEnabledState = enabled ?? true;
        if (!telemetryEnabledState) {
            breadcrumbBuffer.length = 0;
            deduplicationMap.clear();
        }
    });
}

/**
 * Add a breadcrumb to the background Sentry scope buffer.
 */
export function addBreadcrumbToBackground(
    breadcrumb: ExtensionBreadcrumb,
): void {
    if (!telemetryEnabledState) return;

    // Sanitize breadcrumb data
    const sanitizedData = breadcrumb.data
        ? sanitizeObject(breadcrumb.data)
        : undefined;

    const scopedBreadcrumb: ExtensionBreadcrumb = {
        ...breadcrumb,
        data: sanitizedData,
    };

    breadcrumbBuffer.push(scopedBreadcrumb);
    if (breadcrumbBuffer.length > BREADCRUMB_BUFFER_MAX) {
        breadcrumbBuffer.shift();
    }

    // Also push to Sentry scope if client exists
    if (backgroundScope) {
        backgroundScope.addBreadcrumb({
            type: "default",
            category: breadcrumb.category,
            level: breadcrumb.level,
            message: breadcrumb.message,
            data: sanitizedData,
            timestamp: Math.floor(breadcrumb.timestamp / 1000),
        });
    }
}

/**
 * Capture an error in background with deduplication.
 */
export function captureBackgroundError(
    error: unknown,
    context: ErrorContext,
    recentBreadcrumbs?: ExtensionBreadcrumb[],
): void {
    if (!DSN || !client || !telemetryEnabledState) return;

    const serialized = normalizeErrorForSentry(error);

    // Deduplication key
    const dedupKey = `${context.entrypoint}:${context.site ?? "global"}:${context.action}:${serialized.name}:${serialized.message}`;
    const now = Date.now();
    const lastSeen = deduplicationMap.get(dedupKey);
    if (lastSeen && now - lastSeen < DEDUP_WINDOW_MS) {
        logger.log("[sentry] Deduplicated error:", dedupKey);
        return;
    }
    deduplicationMap.set(dedupKey, now);

    // Clean old dedup entries periodically
    if (deduplicationMap.size > 1000) {
        const cutoff = now - DEDUP_WINDOW_MS;
        for (const [key, timestamp] of deduplicationMap.entries()) {
            if (timestamp < cutoff) deduplicationMap.delete(key);
        }
    }

    logger.log("[sentry] Capturing error:", context.action, context.entrypoint);

    // Clone backgroundScope so extension_version and browser_target tags are included
    const captureScope = backgroundScope
        ? backgroundScope.clone()
        : new Scope();
    captureScope.setTag("entrypoint", context.entrypoint);
    if (context.site) captureScope.setTag("site", context.site);
    if (context.action) captureScope.setTag("action", context.action);
    if (context.extra) captureScope.setExtras(sanitizeObject(context.extra));

    // Add recent breadcrumbs from other entrypoints
    if (recentBreadcrumbs && recentBreadcrumbs.length > 0) {
        for (const bc of recentBreadcrumbs) {
            captureScope.addBreadcrumb({
                type: "default",
                category: bc.category,
                level: bc.level,
                message: bc.message,
                data: bc.data,
                timestamp: Math.floor(bc.timestamp / 1000),
            });
        }
    }

    // Also add background breadcrumbs
    for (const bc of breadcrumbBuffer) {
        captureScope.addBreadcrumb({
            type: "default",
            category: bc.category,
            level: bc.level,
            message: bc.message,
            data: bc.data,
            timestamp: Math.floor(bc.timestamp / 1000),
        });
    }

    client.captureException(
        normalizeErrorForSentry(error),
        undefined,
        captureScope,
    );
    logger.log("[sentry] captureException called successfully");
}

/**
 * Normalize error for Sentry capture (preserves Error instance).
 */
function normalizeErrorForSentry(error: unknown): Error {
    if (error instanceof Error) return error;
    if (typeof error === "string") return new Error(error);
    if (error && typeof error === "object") {
        const obj = error as {
            name?: unknown;
            message?: unknown;
            stack?: unknown;
        };
        const err = new Error(
            typeof obj.message === "string" ? obj.message : String(error),
        );
        err.name = typeof obj.name === "string" ? obj.name : "Error";
        if (typeof obj.stack === "string") err.stack = obj.stack;
        return err;
    }
    return new Error(String(error));
}

/**
 * Sanitize object for Sentry extras.
 */
function sanitizeObject(
    obj: Record<string, unknown>,
    seen = new WeakSet<object>(),
): Record<string, string | number | boolean> {
    if (!obj || typeof obj !== "object") return {};
    if (seen.has(obj)) return { "[circular]": true };
    seen.add(obj);

    const result: Record<string, string | number | boolean> = {};
    for (const [key, value] of Object.entries(obj)) {
        const lowerKey = key.toLowerCase();
        if (
            lowerKey.includes("token") ||
            lowerKey.includes("secret") ||
            lowerKey.includes("password") ||
            lowerKey.includes("userid") ||
            lowerKey.includes("username") ||
            lowerKey.includes("discord") ||
            lowerKey.includes("title") ||
            lowerKey.includes("anime") ||
            lowerKey.includes("url") ||
            lowerKey.includes("href") ||
            lowerKey.includes("query")
        ) {
            result[key] = "[redacted]";
            continue;
        }
        if (value && typeof value === "object") {
            if (Array.isArray(value)) {
                result[key] = value
                    .map((v) => String(v).slice(0, 200))
                    .join(", ");
            } else {
                result[key] = JSON.stringify(value).slice(0, 200);
            }
        } else if (typeof value === "string") {
            // Sanitize URLs
            let sanitized = value.replace(
                /https?:\/\/[^\s]+/g,
                "[redacted-url]",
            );
            sanitized = sanitized.slice(0, 200);
            result[key] = sanitized;
        } else {
            result[key] = value as string | number | boolean;
        }
    }
    return result;
}

export function setSentryUser(
    _discordUser: { id: string; username?: string } | null,
): void {
    // Intentionally no-op: Discord user data is not sent to Sentry.
    // Keeps callers (messages.ts, useExtensionStatus.ts) compiling without change.
}

/**
 * Capture error - for background use only.
 * Other entrypoints should send CAPTURE_ERROR message to background.
 */
export function captureError(
    error: unknown,
    context: {
        entrypoint: EntrypointName;
        site?: string;
        action?: string;
        extra?: Record<string, unknown>;
    },
): void {
    if (!DSN || !client) return;

    const errorContext: ErrorContext = {
        entrypoint: context.entrypoint,
        site: context.site,
        action: context.action ?? "unknown",
        extra: context.extra,
    };

    captureBackgroundError(error, errorContext);
}

/**
 * Set telemetry enabled state (for testing or manual toggle).
 */
export function setTelemetryEnabled(enabled: boolean): void {
    telemetryEnabledState = enabled;
    if (!enabled) {
        breadcrumbBuffer.length = 0;
        deduplicationMap.clear();
    }
}
