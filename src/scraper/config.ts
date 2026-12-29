import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { contentScriptMatches, type SiteHosts } from "./matches.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SITES_DIR = join(__dirname, "sites");

function parseSiteStrategy(fileContent: string): SiteHosts | null {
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

export function getSiteHosts() {
    // WXT reads manifest hosts in Node before Vite expands the runtime glob.
    return readdirSync(SITES_DIR)
        .filter(
            (file) =>
                file.endsWith(".ts") &&
                file !== "index.ts" &&
                !/\.(test|spec)\.ts$/.test(file),
        )
        .map((file) => {
            const site = parseSiteStrategy(
                readFileSync(join(SITES_DIR, file), "utf-8"),
            );
            if (!site) throw new Error(`Missing domains in ${file}`);
            return { key: file.slice(0, -3), ...site };
        });
}

export function getContentScriptMatches(): string[] {
    return contentScriptMatches(getSiteHosts());
}
