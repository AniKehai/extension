import { fireInstallTelemetry, fireUpdateTelemetry } from "@/domains/telemetry";
import { logger } from "@/shared/logger";
import { contentScriptsInjected } from "@/shared/storage";
import { reinjectContentScripts } from "./injection";

let lastSeenVersion: string | null = null;
let ensureContentScriptsPromise: Promise<void> | null = null;

export async function initLastSeenVersion(): Promise<void> {
    const storage = await browser.storage.local.get("last_seen_version");
    const version = storage.last_seen_version;
    lastSeenVersion = typeof version === "string" ? version : null;
}

/**
 * Ensures content scripts are injected into all matching tabs.
 * Uses a module-level promise lock to deduplicate concurrent calls.
 * Uses session: storage marker to avoid redundant reinjections within the same browser session.
 *
 * @param force - If true, bypasses the session marker and forces reinjection
 */
export async function ensureContentScriptsInjected(
    force = false,
): Promise<void> {
    // Deduplicate concurrent calls using module promise lock
    if (ensureContentScriptsPromise) {
        await ensureContentScriptsPromise;
        // After waiting, check if we still need to run (another call might have done it)
        if (!force) {
            try {
                const marker = await contentScriptsInjected.getValue();
                if (marker === browser.runtime.id) {
                    return;
                }
            } catch {
                // Storage error: ignore and proceed with injection
            }
        }
    }

    // Check session marker (unless forced)
    if (!force) {
        try {
            const marker = await contentScriptsInjected.getValue();
            if (marker === browser.runtime.id) {
                return;
            }
        } catch {
            // Storage error: ignore and proceed with injection
        }
    }

    // Create the promise that will do the work
    ensureContentScriptsPromise = (async () => {
        try {
            logger.log(
                `[Lifecycle] ${force ? "Force" : "Ensure"} injecting content scripts`,
            );
            await reinjectContentScripts();
            // Mark as done for this runtime ID
            try {
                await contentScriptsInjected.setValue(browser.runtime.id);
            } catch {
                // Storage error: ignore, injection succeeded
            }
        } catch (err) {
            logger.error(
                "[Lifecycle] ensureContentScriptsInjected failed:",
                err,
            );
            throw err;
        } finally {
            // Clear the in-flight lock so a transient failure never leaves a stuck rejected promise
            ensureContentScriptsPromise = null;
        }
    })();

    await ensureContentScriptsPromise;
}

export function setupLifecycleListeners(): void {
    browser.runtime.onInstalled.addListener(async (details) => {
        const currentVersion = browser.runtime.getManifest().version;

        // Always reinject content scripts on install or update
        await ensureContentScriptsInjected(true);

        if (details.reason === "install") {
            logger.log("[Lifecycle] Extension installed, opening welcome page");
            await browser.tabs.create({
                url: browser.runtime.getURL("/welcome.html") as string,
            });
            await browser.storage.local.set({
                last_seen_version: currentVersion,
            });
            lastSeenVersion = currentVersion;

            // Fire install telemetry
            await fireInstallTelemetry().catch((err: unknown) =>
                logger.error("[Lifecycle] fireInstallTelemetry failed:", err),
            );
        } else if (details.reason === "update") {
            // Fallback to reading from storage.local if initLastSeenVersion hasn't completed yet
            let previousVersion = lastSeenVersion ?? details.previousVersion;
            if (previousVersion === null) {
                const storage =
                    await browser.storage.local.get("last_seen_version");
                const version = storage.last_seen_version;
                previousVersion =
                    typeof version === "string"
                        ? version
                        : details.previousVersion;
            }
            if (previousVersion !== currentVersion) {
                logger.log(
                    `[Lifecycle] Extension updated from ${previousVersion} to ${currentVersion}, opening changelog`,
                );
                await browser.tabs.create({
                    url: browser.runtime.getURL("/changelog.html") as string,
                });
                await browser.storage.local.set({
                    last_seen_version: currentVersion,
                });
                lastSeenVersion = currentVersion;

                // Fire update telemetry
                await fireUpdateTelemetry().catch((err: unknown) =>
                    logger.error(
                        "[Lifecycle] fireUpdateTelemetry failed:",
                        err,
                    ),
                );
            }
        }
    });
}
