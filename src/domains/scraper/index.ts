import type { AnimeSite } from "@/shared/types";

/**
 * Zero-config auto-loader for site strategies.
 * Automatically discovers all ./sites/*.ts files (excluding index.ts, *.test.ts)
 * and derives canonical keys from filenames.
 *
 * Works in both:
 * - wxt.config.ts (Bun/Node config time via import.meta.glob)
 * - Vite runtime bundle (content.ts, popup via import.meta.glob)
 */

interface StrategyModule {
    default?: AnimeSite;
    [key: string]: AnimeSite | undefined;
}

/**
 * Derives canonical key from filename.
 * e.g., "hianime.ts" -> "hianime", "miruro-v2.ts" -> "miruro-v2"
 */
function keyFromFilename(filename: string): string {
    return filename
        .replace(/^\.\/sites\//, "")
        .replace(/\.ts$/, "")
        .replace(/\.test$/, "");
}

/**
 * Loads all strategies at build time (for wxt.config.ts) or runtime (for content.ts).
 * Uses Vite's import.meta.glob for both environments.
 */
const strategyModules = import.meta.glob<StrategyModule>("./sites/*.ts", {
    eager: true,
    import: "default",
});

/**
 * Auto-discovers strategies from the modules.
 * Returns array sorted by key for deterministic order.
 */
function loadStrategies(): AnimeSite[] {
    const strategies: AnimeSite[] = [];

    for (const [path, module] of Object.entries(strategyModules)) {
        const key = keyFromFilename(path);

        // Skip index.ts and test files
        if (key === "index" || key.endsWith(".test")) continue;

        const strategy = module?.default;
        if (!strategy) {
            console.warn(`[scraper] No default export in ${path}, skipping`);
            continue;
        }

        // Attach the derived key for reference
        (strategy as AnimeSite & { key: string }).key = key;

        // Derive displayName from key if not provided
        if (!strategy.displayName) {
            strategy.displayName = key
                .split("-")
                .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
                .join(" ");
        }

        strategies.push(strategy);
    }

    // Sort by key for deterministic order
    strategies.sort((a, b) => {
        const keyA = (a as AnimeSite & { key: string }).key;
        const keyB = (b as AnimeSite & { key: string }).key;
        return keyA.localeCompare(keyB);
    });

    return strategies;
}

/**
 * All discovered site strategies in deterministic order.
 */
export const strategies: AnimeSite[] = loadStrategies();

/**
 * Map of strategies by canonical key for O(1) lookup.
 */
export const strategyByKey: Record<string, AnimeSite> = Object.fromEntries(
    strategies.map((s) => [(s as AnimeSite & { key: string }).key, s]),
);

/**
 * Extracts match patterns from all strategies for content script registration.
 * Used in wxt.config.ts to generate manifest matches.
 */
export function getContentScriptMatches(): string[] {
    const matches = new Set<string>();

    for (const strategy of strategies) {
        for (const domain of strategy.domains) {
            matches.add(`*://${domain}/*`);
        }

        if (strategy.iframe_src) {
            for (const src of strategy.iframe_src) {
                matches.add(`*://${src}/*`);
            }
        }
    }

    return Array.from(matches);
}
