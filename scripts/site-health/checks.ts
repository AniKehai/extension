import { lookup } from "node:dns";
import { get } from "node:https";
import { BlockList, type LookupFunction } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import type { TLSSocket } from "node:tls";
import { getSiteHosts } from "../../src/scraper/config.ts";

interface Target {
    host: string;
    domains: string[];
    frames: string[];
}

interface Outcome {
    status: "reachable" | "unverified" | "review" | "failed";
    detail: string;
    expires?: string;
}

export interface Result extends Target, Outcome {
    ms: number;
    attempts: number;
}

const HOST =
    /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

export function targets() {
    const hosts = new Map<string, Target>();
    for (const { key, domains, iframe_src } of getSiteHosts()) {
        for (const [role, names] of [
            ["domains", domains],
            ["frames", iframe_src],
        ] as const) {
            for (const host of new Set(names)) {
                if (!HOST.test(host))
                    throw new Error(`Invalid hostname in ${key}`);
                const target: Target = hosts.get(host) ?? {
                    host,
                    domains: [],
                    frames: [],
                };
                target[role].push(key);
                hosts.set(host, target);
            }
        }
    }
    if (!hosts.size) throw new Error("No configured hosts found");
    return [...hosts.values()].sort((a, b) => a.host.localeCompare(b.host));
}

// Filter the addresses used by the socket itself, without a second DNS lookup.
const reserved = new BlockList();
for (const subnet of [
    "0.0.0.0/8",
    "10.0.0.0/8",
    "100.64.0.0/10",
    "127.0.0.0/8",
    "168.63.129.16/32",
    "169.254.0.0/16",
    "172.16.0.0/12",
    "192.0.0.0/24",
    "192.0.2.0/24",
    "192.88.99.0/24",
    "192.168.0.0/16",
    "198.18.0.0/15",
    "198.51.100.0/24",
    "203.0.113.0/24",
    "224.0.0.0/3",
]) {
    const [ip, bits] = subnet.split("/");
    if (ip) reserved.addSubnet(ip, Number(bits));
}
const globalV6 = new BlockList();
globalV6.addSubnet("2000::", 3, "ipv6");
reserved.addSubnet("2001::", 23, "ipv6");
reserved.addSubnet("2001:db8::", 32, "ipv6");
reserved.addSubnet("2002::", 16, "ipv6");
reserved.addSubnet("3fff::", 20, "ipv6");

const publicLookup: LookupFunction = (host, options, done) => {
    lookup(host, { all: true }, (error, records) => {
        if (error) return done(error, "");
        const addresses = records.filter(({ address, family }) =>
            family === 4
                ? !reserved.check(address)
                : globalV6.check(address, "ipv6") &&
                  !reserved.check(address, "ipv6"),
        );
        const first = addresses[0];
        if (!first)
            return done(
                Object.assign(new Error("No public address"), {
                    code: "NON_PUBLIC",
                }),
                "",
            );
        if (options.all) done(null, addresses);
        else done(null, first.address, first.family);
    });
};

export function classify(
    target: Target,
    code: number,
    location?: string,
): Outcome {
    const detail = `HTTP ${code}`;
    if (code >= 500 || code === 408) return { status: "failed", detail };
    if (code >= 400) {
        const restricted = [401, 403, 429, 451].includes(code);
        const frameRoot = !target.domains.length && code === 404;
        return {
            status: restricted || frameRoot ? "unverified" : "review",
            detail,
        };
    }
    if (code >= 300) {
        const url = location
            ? URL.parse(location, `https://${target.host}/`)
            : null;
        if (url?.protocol !== "https:" || !HOST.test(url.hostname))
            return {
                status: "review",
                detail: `${detail} invalid or non-HTTPS redirect`,
            };
        if (url.hostname !== target.host)
            return { status: "review", detail: `${detail} → ${url.hostname}` };
    }
    return { status: "reachable", detail };
}

function probe(target: Target): Promise<Outcome> {
    return new Promise((resolve, reject) => {
        const request = get(
            {
                hostname: target.host,
                lookup: publicLookup,
                agent: false,
                signal: AbortSignal.timeout(10_000),
                headers: {
                    "User-Agent":
                        "AniKehai-Site-Health/1.0 (+https://github.com/AniKehai/extension)",
                },
            },
            (response) => {
                const certificate = (
                    response.socket as TLSSocket
                ).getPeerCertificate();
                const expiry = Date.parse(certificate?.valid_to);
                // Only inspect the first response's headers. Never load embeds or follow redirects.
                response.destroy();
                const result = classify(
                    target,
                    response.statusCode ?? 500,
                    response.headers.location,
                );
                if (Number.isFinite(expiry)) {
                    result.expires = new Date(expiry)
                        .toISOString()
                        .slice(0, 10);
                    if (expiry - Date.now() <= 14 * 86400000) {
                        if (result.status !== "failed")
                            result.status = "review";
                        result.detail += ` · TLS expires ${result.expires}`;
                    }
                }
                resolve(result);
            },
        );
        request.on("error", reject);
    });
}

function failure(error: unknown): Outcome {
    const code = (error as NodeJS.ErrnoException).code ?? "";
    let detail = "Connection failed";
    if (code === "NON_PUBLIC") detail = "No public DNS address";
    else if (["ENOTFOUND", "EAI_AGAIN"].includes(code))
        detail = "DNS lookup failed";
    else if (["ABORT_ERR", "ETIMEDOUT"].includes(code)) detail = "Timed out";
    else if (/CERT|TLS|SSL|ISSUER|VERIFY/.test(code))
        detail = `TLS failure (${code})`;
    else if (code === "ECONNREFUSED") detail = "Connection refused";
    return { status: "failed", detail };
}

export async function scan(hosts = targets(), check = probe, wait = delay) {
    const results = new Map<string, Result>();
    let pending = [...hosts];
    for (const [attempt, pause] of [0, 30000, 90000].entries()) {
        if (!pending.length) break;
        if (pause) await wait(pause);
        async function worker() {
            for (
                let target = pending.shift();
                target;
                target = pending.shift()
            ) {
                const start = performance.now();
                const result = await check(target).catch(failure);
                const ms = Math.round(performance.now() - start);
                if (ms >= 5000 && result.status === "reachable") {
                    result.status = "review";
                    result.detail += " · slow response";
                }
                results.set(target.host, {
                    ...target,
                    ...result,
                    ms,
                    attempts: attempt + 1,
                });
            }
        }
        await Promise.all(Array.from({ length: 5 }, worker));
        pending = hosts.filter(
            ({ host }) => results.get(host)?.status === "failed",
        );
    }
    return [...results.values()].sort((a, b) => a.host.localeCompare(b.host));
}
