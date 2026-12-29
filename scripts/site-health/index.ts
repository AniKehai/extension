import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { type Result, scan } from "./checks.ts";
import { MARKER, readState, report } from "./report.ts";

const DIR = ".output/site-health";
const TITLE = "🌐 Supported sites health tracker";
const REPO = process.env.GITHUB_REPOSITORY;
const RUN = process.env.GITHUB_RUN_ID;
const LINK = RUN
    ? `https://github.com/${REPO}/actions/runs/${RUN}`
    : "report.md";

interface Snapshot {
    checked: string;
    results: Result[];
}

interface Issue {
    number: number;
    body: string | null;
    state: "open" | "closed";
    user: { login: string };
    pull_request?: unknown;
}

async function checkSites() {
    const results = await scan();
    const checked = new Date().toISOString();
    const { full } = report(results, {}, checked, LINK);
    await mkdir(DIR, { recursive: true });
    await writeFile(
        `${DIR}/results.json`,
        JSON.stringify({ checked, results }, null, 2),
    );
    await writeFile(`${DIR}/report.md`, full);
    if (process.env.GITHUB_STEP_SUMMARY)
        await appendFile(process.env.GITHUB_STEP_SUMMARY, `${full}\n`);
    process.stdout.write(
        `Checked ${results.length} hosts. See ${DIR}/report.md\n`,
    );
}

async function issues(path: string, method = "GET", data?: object) {
    const response = await fetch(
        `https://api.github.com/repos/${REPO}/issues${path}`,
        {
            method,
            headers: {
                Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
                Accept: "application/vnd.github+json",
                "Content-Type": "application/json",
            },
            redirect: "error",
            signal: AbortSignal.timeout(15000),
            body: JSON.stringify(data),
        },
    );
    if (!response.ok)
        throw new Error(
            `GitHub issues ${method} failed (HTTP ${response.status})`,
        );
    return response;
}

async function findTracker() {
    for (let page = 1; ; page++) {
        const response = await issues(
            `?state=all&creator=github-actions%5Bbot%5D&per_page=100&page=${page}`,
        );
        const entries: Issue[] = await response.json();
        const tracker = entries.find(
            (issue) =>
                !issue.pull_request &&
                issue.user.login === "github-actions[bot]" &&
                issue.body?.includes(MARKER),
        );
        if (tracker || entries.length < 100) return tracker;
    }
}

async function notify(webhook: string, content: string) {
    const url = URL.parse(webhook);
    if (
        url?.origin !== "https://discord.com" ||
        !url.pathname.startsWith("/api/webhooks/")
    )
        throw new Error("Invalid site health Discord webhook");
    url.searchParams.set("wait", "true");
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, allowed_mentions: { parse: [] } }),
        signal: AbortSignal.timeout(15000),
        redirect: "error",
    }).catch(() => {
        throw new Error("Discord webhook request failed");
    });
    if (!response.ok || !(await response.json()).id)
        throw new Error(
            `Discord delivery unconfirmed (HTTP ${response.status})`,
        );
}

async function publish() {
    if (!RUN || !REPO || !process.env.GITHUB_TOKEN)
        throw new Error("Publishing requires GitHub Actions");
    const { checked, results }: Snapshot = JSON.parse(
        await readFile(`${DIR}/results.json`, "utf8"),
    );
    if (!results.length) throw new Error("Empty site health report");
    const tracker = await findTracker();
    const previous = tracker?.body ? readState(tracker.body) : {};
    const { open, body, notification } = report(
        results,
        previous,
        checked,
        LINK,
    );
    if (tracker && (open || tracker.state === "open")) {
        await issues(`/${tracker.number}`, "PATCH", {
            body,
            state: open ? "open" : "closed",
        });
    } else if (!tracker && open) {
        await issues("", "POST", { title: TITLE, body });
    }

    const webhook = process.env.SITE_HEALTH_DISCORD_WEBHOOK;
    if (!webhook)
        process.stdout.write(
            "Discord alerts are disabled. Set SITE_HEALTH_DISCORD_WEBHOOK to enable them.\n",
        );
    else if (notification) await notify(webhook, notification);
}

if (process.argv[2] === "publish") await publish();
else await checkSites();
