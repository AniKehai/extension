import type { AnimeSite } from "@/shared/types";

type StrategyModule = AnimeSite;

function keyFromFilename(filename: string): string {
    return filename
        .replace(/^\.\/sites\//, "")
        .replace(/\.ts$/, "")
        .replace(/\.test$/, "");
}

const strategyModules = import.meta.glob<StrategyModule>("./sites/*.ts", {
    eager: true,
    import: "default",
});

function loadStrategies(): AnimeSite[] {
    const strategies: AnimeSite[] = [];

    for (const [path, module] of Object.entries(strategyModules)) {
        const key = keyFromFilename(path);

        if (key === "index" || key.endsWith(".test")) continue;

        const strategy = module;
        if (!strategy) {
            console.warn(`[scraper] No default export in ${path}, skipping`);
            continue;
        }

        (strategy as AnimeSite & { key: string }).key = key;

        if (!strategy.displayName) {
            strategy.displayName = key
                .split("-")
                .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
                .join(" ");
        }

        strategies.push(strategy);
    }

    strategies.sort((a, b) => {
        const keyA = (a as AnimeSite & { key: string }).key;
        const keyB = (b as AnimeSite & { key: string }).key;
        return keyA.localeCompare(keyB);
    });

    return strategies;
}

export const strategies: AnimeSite[] = loadStrategies();

export const strategyByKey: Record<string, AnimeSite> = Object.fromEntries(
    strategies.map((s) => [(s as AnimeSite & { key: string }).key, s]),
);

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
