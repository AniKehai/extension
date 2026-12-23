let isEnabled = false;
let currentEntrypoint = "background";

if (typeof browser !== "undefined" && browser.storage) {
    try {
        if (browser.runtime?.id) {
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
    } catch {}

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

function createDefaultLogFn(level: "info" | "warning" | "error") {
    return (...args: unknown[]) => {
        if (!isEnabled && level !== "error") return;

        const prefix = `[${level.toUpperCase()}] [${currentEntrypoint}]`;
        const consoleArgs = [prefix, ...args];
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
    log: createDefaultLogFn("info"),
    warn: createDefaultLogFn("warning"),
    error: createDefaultLogFn("error"),
    setEntrypoint: (entrypoint: string) => {
        currentEntrypoint = entrypoint;
    },
};
