/**
 * Placeholder for scraper domain - will be fully implemented in Micro-Phase 7.
 * Currently exports empty strategy maps for customization domain-registry.
 */

export interface AnimeSite {
    domains: string[];
    iframe_src: string[];
    getAnimeMetadata: () => unknown;
    getProgressStats: () => unknown;
    displayName?: string;
}

export const strategies: AnimeSite[] = [];
export const strategyByKey: Record<string, AnimeSite> = {};
