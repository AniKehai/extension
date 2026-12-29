import type { Result } from "./checks.ts";

interface History {
    since: string;
    runs: number;
    status: Result["status"];
}

export type State = Record<string, History>;
export const MARKER = "<!-- anikehai-site-health:";
const priority = { failed: 0, review: 1, unverified: 2, reachable: 3 };

export function readState(body: string): State {
    const encoded = body.split(MARKER)[1]?.split(" -->")[0];
    if (!encoded) throw new Error("Missing site health history");
    return JSON.parse(Buffer.from(encoded, "base64").toString("utf8"));
}

function impact(result: Result) {
    return [
        result.domains.length && `Domain for ${result.domains.join(", ")}`,
        result.frames.length && `Iframe for ${result.frames.join(", ")}`,
    ]
        .filter(Boolean)
        .join(" · ");
}

export function report(
    results: Result[],
    previous: State,
    checked: string,
    link: string,
) {
    const sorted = [...results].sort(
        (a, b) =>
            priority[a.status] - priority[b.status] ||
            b.frames.length - a.frames.length,
    );
    const active = sorted.filter(
        (r) => r.status === "failed" || r.status === "review",
    );
    const failed = active.filter((r) => r.status === "failed").length;
    const uncertain = sorted.filter((r) => r.status === "unverified").length;
    const recovered = sorted.filter(
        (r) =>
            previous[r.host] &&
            (r.status === "reachable" || r.status === "unverified"),
    );
    const summary = `${sorted.length} hosts · ${failed} failed · ${active.length - failed} for review · ${uncertain} unverified · ${sorted.length - active.length - uncertain} reachable`;
    const intro = [
        `Checked ${checked} · [Workflow run](${link})`,
        "",
        summary,
        "",
        "Checks cover HTTPS response headers at the host root. Restricted responses and iframe roots returning 404 are inconclusive. Playback is untested.",
    ];
    const full = [
        "# AniKehai site health",
        "",
        ...intro,
        "",
        "| Host | Status | Result | Time | Attempts | TLS expiry | Used by |",
        "|---|---|---|---:|---:|---|---|",
        ...sorted.map(
            (r) =>
                `| \`${r.host}\` | ${r.status} | ${r.detail} | ${r.ms} ms | ${r.attempts} | ${r.expires ?? "—"} | ${impact(r)} |`,
        ),
    ];
    const next: State = {};
    const alerts: string[] = [];
    const tracker = [...intro, "", "## Needs attention", ""];
    if (!active.length) tracker.push("No outstanding alerts.");
    for (const result of active) {
        const { host, status, detail } = result;
        const last = previous[host];
        const history = {
            since: last?.since ?? checked.slice(0, 10),
            runs: (last?.runs ?? 0) + 1,
            status,
        };
        next[host] = history;
        const label = !last
            ? "New"
            : last.status !== status
              ? "Changed"
              : "Ongoing";
        const line = `${label} · \`${host}\` — ${detail} · ${impact(result)}`;
        tracker.push(
            `- **${status}** · ${line} · since ${history.since} (${history.runs} consecutive checks)`,
        );
        alerts.push(`${status === "failed" ? "🔴" : "🟠"} ${line}`);
    }
    if (recovered.length) {
        tracker.push("", "## Cleared since the last run", "");
        for (const r of recovered) {
            const label =
                r.status === "unverified"
                    ? "Responding, still unverified"
                    : "Recovered";
            const line = `${label} · \`${r.host}\` — ${r.detail}`;
            tracker.push(`- ${line}`);
            alerts.push(`${r.status === "unverified" ? "⚪" : "🟢"} ${line}`);
        }
    }
    const history = Buffer.from(JSON.stringify(next)).toString("base64");
    tracker.push("", `${MARKER}${history} -->`);
    const lines = [
        "**AniKehai site health**",
        summary,
        `${recovered.length} cleared · [Full report](<${link}>)`,
        "",
    ];
    for (const [index, line] of alerts.entries()) {
        if (lines.join("\n").length + line.length > 1900) {
            lines.push(`… ${alerts.length - index} more in the report`);
            break;
        }
        lines.push(line);
    }
    return {
        full: full.join("\n"),
        body: tracker.join("\n"),
        open: active.length > 0,
        notification: alerts.length ? lines.join("\n") : null,
    };
}
