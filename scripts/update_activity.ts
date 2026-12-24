import { readFile, writeFile } from "node:fs/promises";

function count(value: unknown): number {
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0)
        throw new Error("Invalid statistics response");
    return value;
}

async function activity() {
    const response = await fetch("https://api.anikehai.app/v1/stats", {
        signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`AniKehai returned ${response.status}`);
    const stats = (await response.json()) as Record<string, unknown>;
    return {
        total: count(stats.totalInstalls),
        daily: count(stats.dailyActiveUsers),
        weekly: count(stats.weeklyActiveUsers),
    };
}

function badge(label: string, value: number) {
    const title = encodeURIComponent(label);
    const number = value.toLocaleString("en-US");
    return `![${label}](https://img.shields.io/badge/${title}-${number}-8b5cf6)`;
}

const readme = await readFile("README.md", "utf8");
const pattern = /<!-- ACTIVITY:START -->[\s\S]*?<!-- ACTIVITY:END -->/;
if (!pattern.test(readme)) throw new Error("Missing README statistics markers");

const { total, daily, weekly } = await activity();
const block = [
    "<!-- ACTIVITY:START -->",
    badge("Total installs", total),
    badge("Daily active", daily),
    badge("Weekly active", weekly),
    "<!-- ACTIVITY:END -->",
].join("\n");
const updated = readme.replace(pattern, block);
if (updated !== readme) await writeFile("README.md", updated);
