import type { AnimeSite } from "@/shared/types";
import { contentScriptMatches } from "./matches";

const modules = import.meta.glob<AnimeSite>(
    [
        "./sites/*.ts",
        "!./sites/*.test.ts",
        "!./sites/*.spec.ts",
        "!./sites/index.ts",
    ],
    { eager: true, import: "default" },
);

export const strategies = Object.entries(modules)
    .map(([path, site]) => {
        const key = path.slice("./sites/".length, -3);
        const displayName =
            site.displayName ??
            key
                .split("-")
                .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
                .join(" ");
        return { ...site, key, displayName };
    })
    .sort((a, b) => a.key.localeCompare(b.key));

export const strategyByKey = Object.fromEntries(
    strategies.map((site) => [site.key, site]),
);

export function getContentScriptMatches() {
    return contentScriptMatches(strategies);
}
