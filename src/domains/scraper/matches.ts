/**
 * Build-time synchronous match patterns for content scripts.
 * Works in both Node.js (wxt.config.ts) and Vite (content.ts) contexts.
 * Uses import.meta.glob with `as: "raw"` in Vite to get file content as strings.
 */

interface SiteStrategy {
    domains: string[];
    iframe_src?: string[];
}

/**
 * Extracts domains and iframe_src from a site strategy file content using regex.
 */
function parseSiteStrategy(fileContent: string): SiteStrategy | null {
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
 * Gets all site strategy file paths using import.meta.glob.
 * In Vite, this returns a record of file paths to raw content strings.
 * In Node.js (wxt.config.ts), this module is not used - config.ts is used instead.
 */
const siteFileGlobs = import.meta.glob<string>("./sites/*.ts", {
    query: "?raw",
    import: "default",
    eager: true,
});

/**
 * Loads all site strategies and returns content script match patterns.
 * This is evaluated at build time in Vite context.
 */
export function getContentScriptMatches(): string[] {
    const matches = new Set<string>();

    for (const [path, content] of Object.entries(siteFileGlobs)) {
        // Skip index.ts and test files
        const filename = path.split("/").pop() || "";
        if (filename === "index.ts" || filename.endsWith(".test.ts")) continue;

        const strategy = parseSiteStrategy(content);
        if (!strategy) continue;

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
