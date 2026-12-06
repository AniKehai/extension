let isEnabled = false;
let currentEntrypoint = "background";

/**
 * Evaluate lazy function arguments (functions) to their resolved values.
 */
function evaluateArgs(args: unknown[]): unknown[] {
    return args.map((arg) => (typeof arg === "function" ? arg() : arg));
}

/**
 * Sanitize log data for console output.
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
 * Create a namespaced logger for a specific module/category.
 */
export function createLogger(namespace: string) {
    const logFn = (
        level: "debug" | "info" | "warning" | "error",
        message: string,
        ...data: unknown[]
    ) => {
        // Evaluate lazy functions once
        const evaluatedData = evaluateArgs(data);
        const _sanitizedData =
            evaluatedData.length > 0
                ? sanitizeLogData(evaluatedData)
                : undefined;

        // Print to console (with evaluated data)
        const prefix = `[${level.toUpperCase()}] [${namespace}]`;
        const args = [prefix, message, ...evaluatedData];
        if (level === "error") {
            console.error(...args);
        } else if (level === "warning") {
            console.warn(...args);
        } else {
            console.log(...args);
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

function createDefaultLogFn(level: "debug" | "info" | "warning" | "error") {
    return (...args: unknown[]) => {
        if (level === "error" && !isEnabled) {
            // Still report errors even when logging is disabled
        } else if (!isEnabled) {
            return;
        }

        // Evaluate lazy functions once
        const evaluatedArgs = evaluateArgs(args);
        const message = evaluatedArgs.join(" ");
        const _sanitizedData =
            evaluatedArgs.length > 0
                ? sanitizeLogData(evaluatedArgs)
                : undefined;

        // Print to console (with evaluated args)
        const prefix = `[${level.toUpperCase()}] [${currentEntrypoint}]`;
        const consoleArgs = [prefix, message, ...evaluatedArgs];
        if (level === "error") {
            console.error(...consoleArgs);
        } else if (level === "warning") {
            console.warn(...consoleArgs);
        } else {
            console.log(...consoleArgs);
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
    // Set entrypoint for logging context
    setEntrypoint: (entrypoint: string) => {
        currentEntrypoint = entrypoint;
    },
};
