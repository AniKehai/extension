import { ArrowUpRight, Search } from "lucide-react";
import { memo, useState } from "react";
import { strategyByKey } from "@/domains/scraper";
import { SiteIcon } from "@/shared/ui/components/SiteIcon";
import { Switch } from "@/shared/ui/components/Switch";
import type { SectionProps } from "./SettingsGroup";

const sites = Object.entries(strategyByKey).map(([key, site]) => ({
    key,
    name: site.displayName ?? key,
    domains: [...new Set(site.domains)],
}));

export const SitesSection = memo(function SitesSection({
    disabledSites,
    toggleDisabledSite,
}: Pick<SectionProps["status"], "disabledSites" | "toggleDisabledSite">) {
    const [query, setQuery] = useState("");
    const term = query.trim().toLowerCase();
    const matches = sites.filter(
        ({ name, domains }) =>
            name.toLowerCase().includes(term) ||
            domains.some((domain) => domain.includes(term)),
    );

    return (
        <section aria-label="Site controls" className="flex flex-col gap-2.5">
            <label className="flex items-center gap-2 rounded-lg border border-outline-variant bg-surface-container px-3 py-2 text-on-surface-variant focus-within:border-on-surface-variant">
                <Search size={15} aria-hidden="true" />
                <input
                    type="search"
                    aria-label="Search sites or domains"
                    placeholder="Search sites or domains"
                    className="min-w-0 flex-1 bg-transparent text-[13px] text-on-surface outline-none focus-visible:shadow-none! placeholder:text-on-surface-variant"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                />
                <span role="status" className="text-xs tabular-nums">
                    {matches.length} {matches.length === 1 ? "site" : "sites"}
                </span>
            </label>
            {matches.length === 0 && (
                <p className="py-6 text-center text-sm text-on-surface-variant">
                    No matching sites
                </p>
            )}
            {matches.map(({ key, name, domains }) => {
                const enabled = !disabledSites.includes(key);
                return (
                    <article
                        key={key}
                        aria-label={name}
                        className="[content-visibility:auto] [contain-intrinsic-block-size:auto_64px] flex flex-col gap-2.5 rounded-xl border border-outline-variant bg-surface-container p-3"
                    >
                        <div className="flex items-center gap-2.5">
                            <SiteIcon domain={domains[0]} />
                            <h3 className="min-w-0 flex-1 truncate text-sm font-semibold text-on-surface">
                                {name}
                            </h3>
                            <span className="text-xs text-on-surface-variant">
                                {enabled ? "Presence on" : "Presence off"}
                            </span>
                            <Switch
                                checked={enabled}
                                onChange={() => toggleDisabledSite(key)}
                                label={`Presence on ${name}`}
                            />
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {domains.map((domain) => (
                                <a
                                    key={domain}
                                    href={`https://${domain}/`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`Open ${domain} in a new tab`}
                                    className="inline-flex max-w-full items-center gap-1 rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
                                >
                                    <span className="wrap-anywhere">
                                        {domain}
                                    </span>
                                    <ArrowUpRight
                                        size={13}
                                        aria-hidden="true"
                                        className="shrink-0"
                                    />
                                </a>
                            ))}
                        </div>
                    </article>
                );
            })}
        </section>
    );
});
