import type { AnimeSite } from "@/shared/types";

export type SiteHosts = Pick<AnimeSite, "domains" | "iframe_src">;

export function contentScriptMatches(sites: SiteHosts[]) {
    const hosts = new Set<string>();
    for (const site of sites) {
        for (const host of [...site.domains, ...site.iframe_src])
            hosts.add(host);
    }
    return Array.from(hosts, (host) => `*://${host}/*`);
}
