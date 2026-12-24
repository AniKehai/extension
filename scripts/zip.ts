import { $ } from "bun";

const [browser, ...args] = process.argv.slice(2);
const flags = args.filter((arg) => arg !== "--");
if (
    (browser !== "chrome" && browser !== "edge") ||
    flags.some((flag) => flag !== "--store")
) {
    throw new Error("Usage: bun run zip:<chrome|edge> [--store]");
}

const target = flags.includes("--store") ? "store" : "manual";
await $`ANIKEHAI_ZIP_TARGET=${target} wxt zip -b ${browser}`;
