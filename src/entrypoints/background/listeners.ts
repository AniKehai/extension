import { syncCustomDomainScripts } from "@/domains/customization";
import {
    clearAnimeState,
    getRawState,
    hasActiveSession,
} from "@/domains/playback";
import { logger } from "@/shared/logger";
import { customDomains, pendingCustomDomain } from "@/shared/storage";
import { activityTimeout, clearPresence, resetActivityTimeout } from "./state";

export function setupTabListeners(): void {
    browser.tabs.onRemoved.addListener((tabId) => {
        const rawState = getRawState();
        if (hasActiveSession() && rawState.tabId === tabId) {
            logger.log("[listeners] Tracked tab closed, clearing presence");
            if (activityTimeout) clearTimeout(activityTimeout);
            clearAnimeState();
            clearPresence("tab_removed").catch((err) =>
                logger.error("[listeners] clearPresence failed:", err),
            );
        }
    });

    browser.tabs.onActivated.addListener(async (activeInfo) => {
        const rawState = getRawState();
        if (hasActiveSession() && rawState.tabId !== activeInfo.tabId) {
            logger.log(
                "[listeners] Switched away from tracked tab, starting timeout",
            );
            resetActivityTimeout();
        }
    });
}

export async function registerCustomDomainScripts(): Promise<void> {
    const domains = await customDomains.getValue();
    if (!domains || Object.keys(domains).length === 0) return;
    await syncCustomDomainScripts(domains);
}

export function setupCustomDomainListeners(): void {
    // Watch for changes to customDomains and sync scripts automatically
    customDomains.watch(async (newDomains) => {
        try {
            await syncCustomDomainScripts(newDomains ?? {});
        } catch (err) {
            logger.error("[listeners] Custom domain sync failed:", err);
        }
    });

    // Handle permissions.onAdded - when user grants permission via browser dialog
    browser.permissions.onAdded.addListener(async (permissions) => {
        if (!permissions.origins || permissions.origins.length === 0) return;

        const pending = await pendingCustomDomain.getValue();
        if (!pending) return;

        // Check if any of the granted origins match our pending domain
        const pendingOrigin = `*://*.${pending.domain}/*`;
        const hasMatchingOrigin = permissions.origins.some(
            (origin) =>
                origin === pendingOrigin ||
                origin.endsWith(`.${pending.domain}/*`),
        );

        if (hasMatchingOrigin) {
            logger.log(
                "[listeners] Permission granted for pending custom domain:",
                pending.domain,
            );
            const latestDomains = (await customDomains.getValue()) ?? {};
            const updatedDomains = {
                ...latestDomains,
                [pending.domain]: pending.siteKey,
            };
            await customDomains.setValue(updatedDomains);
            await pendingCustomDomain.setValue(null);
            // syncCustomDomainScripts will be triggered by customDomains.watch
        }
    });
}
