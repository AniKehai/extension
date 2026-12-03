import { strategyByKey } from "@/domains/scraper";
import { customDomains, disabledSites } from "./settings";

/**
 * Registers dynamic content scripts for custom mirror domains.
 * This allows users to add their own domains that map to existing site strategies.
 */
export async function registerCustomDomainScripts(): Promise<void> {
    const domains = await customDomains.getValue();
    const disabled = await disabledSites.getValue();

    for (const [domain, siteKey] of Object.entries(domains)) {
        if (disabled.includes(siteKey)) continue;

        const strategy = strategyByKey[siteKey];
        if (!strategy) {
            console.warn(
                `[customization] Unknown site key for custom domain: ${siteKey}`,
            );
            continue;
        }

        try {
            await browser.scripting.registerContentScripts([
                {
                    id: `custom-${siteKey}-${domain}`,
                    matches: [`*://${domain}/*`],
                    js: ["content.js"],
                    allFrames: true,
                    runAt: "document_start",
                    world: "ISOLATED",
                },
            ]);
        } catch (err) {
            console.error(
                `[customization] Failed to register custom domain ${domain}:`,
                err,
            );
        }
    }
}

/**
 * Unregisters all custom domain content scripts.
 */
export async function unregisterAllCustomDomainScripts(): Promise<void> {
    try {
        const scripts = await browser.scripting.getRegisteredContentScripts();
        const customScriptIds = scripts
            .filter((s) => s.id.startsWith("custom-"))
            .map((s) => s.id);

        if (customScriptIds.length > 0) {
            await browser.scripting.unregisterContentScripts({
                ids: customScriptIds,
            });
        }
    } catch (err) {
        console.error(
            "[customization] Failed to unregister custom domain scripts:",
            err,
        );
    }
}

/**
 * Re-registers all custom domain scripts (unregisters old, registers new).
 * Call this when customDomains or disabledSites storage changes.
 */
export async function reRegisterCustomDomainScripts(): Promise<void> {
    await unregisterAllCustomDomainScripts();
    await registerCustomDomainScripts();
}

/**
 * Validates that a custom domain can be registered (not already used, valid format).
 */
export function validateCustomDomain(
    domain: string,
    siteKey: string,
): { valid: boolean; error?: string } {
    if (!domain || typeof domain !== "string") {
        return { valid: false, error: "Domain is required" };
    }

    // Basic hostname validation
    const hostnameRegex =
        /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    if (!hostnameRegex.test(domain)) {
        return { valid: false, error: "Invalid domain format" };
    }

    // Check if site key exists
    if (!strategyByKey[siteKey]) {
        return { valid: false, error: `Unknown site strategy: ${siteKey}` };
    }

    return { valid: true };
}
