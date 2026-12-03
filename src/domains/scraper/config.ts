/**
 * Node.js-compatible config-time loader for site strategies.
 * Used in wxt.config.ts to generate manifest matches without Vite's import.meta.glob.
 * Parses site files as text to extract domains and iframe_src without importing modules.
 */

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SITES_DIR = join(__dirname, "sites");

interface SiteStrategy {
    domains: string[];
    iframe_src?: string[];
}

/**
 * Extracts domains and iframe_src from a site strategy file using regex.
 * This avoids importing the module (which would fail due to @/ aliases in Node.js).
 */
function parseSiteStrategy(fileContent: string): SiteStrategy | null {
    // Match the domains array
    const domainsMatch = fileContent.match(/domains:\s*\[([^\]]+)\]/);
    const iframeMatch = fileContent.match(/iframe_src:\s*\[([^\]]+)\]/);

    if (!domainsMatch?.[1]) return null;

    const domains = domainsMatch[1]
        .split(",")
        .map((d) => d.trim().replace(/['"]/g, ""))
        .filter(Boolean);

    let iframe_src: string[] = [];
    if (iframeMatch?.[1]) {
        iframe_src = iframeMatch[1]
            .split(",")
            .map((s) => s.trim().replace(/['"]/g, ""))
            .filter(Boolean);
    }

    return { domains, iframe_src };
}

/**
 * Extracts match patterns from all strategies for content script registration.
 * Synchronous version for wxt.config.ts.
 */
export function getContentScriptMatches(): string[] {
    const matches = new Set<string>();

    const files = readdirSync(SITES_DIR).filter(
        (f) => f.endsWith(".ts") && f !== "index.ts" && !f.endsWith(".test.ts"),
    );

    for (const file of files) {
        const filePath = join(SITES_DIR, file);
        const content = readFileSync(filePath, "utf-8");
        const strategy = parseSiteStrategy(content);

        if (!strategy) {
            console.warn(`[scraper] Could not parse ${file}, skipping`);
            continue;
        }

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
