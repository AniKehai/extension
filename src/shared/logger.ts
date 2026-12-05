import { addBreadcrumb, clearLocalBreadcrumbs, reportError } from "./errors";
import type { EntrypointName, ExtensionBreadcrumb } from "./types";

let isEnabled = false;

let currentEntrypoint: EntrypointName = "background";

/**
 * Set the current entrypoint for breadcrumb tagging.
 * Called once at startup in each entrypoint.
 */
export function setLoggerEntrypoint(entrypoint: EntrypointName): void {
    currentEntrypoint = entrypoint;
}

/**
 * Create a namespaced logger for a specific module/category.
 */
export function createLogger(namespace: string) {
    const logFn = (
        level: ExtensionBreadcrumb["level"],
        message: string,
        ...data: unknown[]
    ) => {
        const sanitizedData =
            data.length > 0 ? sanitizeLogData(data) : undefined;

        // Print to console
        const prefix = `[${level.toUpperCase()}] [${namespace}]`;
        const args = [prefix, message, ...data];
        if (level === "error") {
            console.error(...args);
        } else if (level === "warning") {
            console.warn(...args);
        } else {
            console.log(...args);
        }

        // Record breadcrumb
        const breadcrumb: ExtensionBreadcrumb = {
            timestamp: Date.now(),
            entrypoint: currentEntrypoint,
            category: namespace,
            level,
            message,
            data: sanitizedData,
        };
        addBreadcrumb(breadcrumb);

        // If error level, also report as error
        if (level === "error" && data.length > 0) {
            const errorLike = data.find((d) => d instanceof Error);
            if (errorLike instanceof Error) {
                reportLogError(errorLike, message, namespace);
            }
        }
    };

    return {
        debug: (message: string, ...data: unknown[]) =>
            logFn("debug", message, ...data),
        info: (message: string, ...data: unknown[]) =>
            logFn("info", message, ...data),
        warn: (message: string, ...data: unknown[]) =>
            logFn("warning", message, ...data),
        error: (message: string, ...data: unknown[]) =>
            logFn("error", message, ...data),
    };
}

/**
 * Sanitize log data for breadcrumbs.
 */
function sanitizeLogData(
    data: unknown[],
): Record<string, string | number | boolean> {
    const result: Record<string, string | number | boolean> = {};
    for (let i = 0; i < data.length; i++) {
        const value = data[i];
        if (value instanceof Error) {
            result[`error_${i}`] = `${value.name}: ${value.message}`;
            if (value.stack) {
                result[`stack_${i}`] = value.stack.slice(0, 200);
            }
        } else if (value && typeof value === "object") {
            try {
                result[`obj_${i}`] = JSON.stringify(value).slice(0, 200);
            } catch {
                result[`obj_${i}`] = "[unserializable]";
            }
        } else {
            result[`arg_${i}`] = String(value).slice(0, 200);
        }
    }
    return result;
}

/**
 * Report an error from logger.error() calls.
 */
function reportLogError(
    error: Error,
    message: string,
    namespace: string,
): void {
    try {
        reportError(error, {
            entrypoint: currentEntrypoint,
            action: `logger.${namespace}`,
            extra: { message },
        });
    } catch {
        // Ignore
    }
}

if (typeof browser !== "undefined" && browser.storage) {
    try {
        if (!browser.runtime?.id) {
            // No runtime ID (e.g., invalidated content script context)
        } else {
            browser.storage.local
                .get("enable_logs")
                .then((res) => {
                    isEnabled = !!res.enable_logs;
                })
                .catch(() => {});

            browser.storage.onChanged.addListener((changes, areaName) => {
                if (!browser.runtime?.id) return;
                if (areaName === "local" && changes.enable_logs) {
                    isEnabled = Boolean(changes.enable_logs.newValue);
                }
            });
        }
    } catch {
        // Ignore storage access errors
    }

    Object.defineProperty(globalThis, "enable_logs", {
        get: () => isEnabled,
        set: (value: boolean) => {
            isEnabled = value;
            if (typeof browser !== "undefined" && browser.storage) {
                browser.storage.local
                    .set({ enable_logs: value })
                    .catch(() => {});
            }
            console.log(
                `%c[AniKehai] Developer logging ${value ? "ENABLED" : "DISABLED"}`,
                "color: #22d3ee; font-weight: bold;",
            );
        },
        configurable: true,
    });
}

// Backward-compatible global logger
const evaluate = (arg: unknown) => (typeof arg === "function" ? arg() : arg);

function createDefaultLogFn(level: ExtensionBreadcrumb["level"]) {
    return (...args: unknown[]) => {
        if (level === "error" && !isEnabled) {
            // Still report errors even when logging is disabled
        } else if (!isEnabled) {
            return;
        }

        const message = args.map(evaluate).join(" ");
        const sanitizedData =
            args.length > 0 ? sanitizeLogData(args) : undefined;

        // Print to console
        const prefix = `[${level.toUpperCase()}] [global]`;
        const consoleArgs = [prefix, message, ...args];
        if (level === "error") {
            console.error(...consoleArgs);
        } else if (level === "warning") {
            console.warn(...consoleArgs);
        } else {
            console.log(...consoleArgs);
        }

        // Record breadcrumb
        const breadcrumb: ExtensionBreadcrumb = {
            timestamp: Date.now(),
            entrypoint: currentEntrypoint,
            category: "global",
            level,
            message,
            data: sanitizedData,
        };
        addBreadcrumb(breadcrumb);

        // If error level, also report as error
        if (level === "error" && args.length > 0) {
            const errorLike = args.find((d) => d instanceof Error);
            if (errorLike instanceof Error) {
                reportLogError(errorLike, message, "global");
            }
        }
    };
}

export const logger = {
    get isEnabled() {
        return isEnabled;
    },
    log: createDefaultLogFn("info"),
    warn: createDefaultLogFn("warning"),
    error: createDefaultLogFn("error"),
    // Expose the new namespaced logger factory
    create: createLogger,
    // Expose setEntrypoint for initialization
    setEntrypoint: setLoggerEntrypoint,
    // Expose clearBreadcrumbs for telemetry toggle
    clearBreadcrumbs: () => clearLocalBreadcrumbs(currentEntrypoint),
};
