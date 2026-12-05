import { browser } from "wxt/browser";

function buildOrigins(domain: string): string[] {
    const cleanDomain = domain.toLowerCase().replace(/^www\./, "");
    return [`*://*.${cleanDomain}/*`];
}

export async function requestDomainPermission(
    domain: string,
): Promise<boolean> {
    const origins = buildOrigins(domain);
    try {
        return await browser.permissions.request({ origins });
    } catch {
        return false;
    }
}

export async function hasDomainPermission(domain: string): Promise<boolean> {
    const origins = buildOrigins(domain);
    try {
        return await browser.permissions.contains({ origins });
    } catch {
        return false;
    }
}

export async function removeDomainPermission(domain: string): Promise<boolean> {
    const origins = buildOrigins(domain);
    try {
        await browser.permissions.remove({ origins });
        return true;
    } catch {
        return false;
    }
}
