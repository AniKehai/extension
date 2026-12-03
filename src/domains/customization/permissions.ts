/**
 * Requests optional host permissions for custom mirror domains.
 */
export async function requestCustomDomainPermissions(
    origins: string[],
): Promise<boolean> {
    if (origins.length === 0) return true;

    try {
        const granted = await browser.permissions.request({
            origins,
        });
        return granted;
    } catch (err) {
        console.error("[customization] Failed to request permissions:", err);
        return false;
    }
}

/**
 * Checks if the extension already has host permissions for the given origins.
 */
export async function hasCustomDomainPermissions(
    origins: string[],
): Promise<boolean> {
    if (origins.length === 0) return true;

    try {
        return await browser.permissions.contains({
            origins,
        });
    } catch (err) {
        console.error("[customization] Failed to check permissions:", err);
        return false;
    }
}

/**
 * Removes host permissions for the given origins.
 */
export async function removeCustomDomainPermissions(
    origins: string[],
): Promise<void> {
    if (origins.length === 0) return;

    try {
        await browser.permissions.remove({
            origins,
        });
    } catch (err) {
        console.error("[customization] Failed to remove permissions:", err);
    }
}

/**
 * Gets all currently granted host permissions.
 */
export async function getGrantedHostPermissions(): Promise<string[]> {
    try {
        const permissions = await browser.permissions.getAll();
        return permissions.origins || [];
    } catch (err) {
        console.error("[customization] Failed to get permissions:", err);
        return [];
    }
}

/**
 * Builds origin patterns for custom domains.
 * Converts domain hostnames to match patterns like "*://example.com/*"
 */
export function buildOriginPatterns(domains: string[]): string[] {
    return domains.map((domain) => `*://${domain}/*`);
}
