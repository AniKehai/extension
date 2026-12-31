import { ArrowUpRight, Search, Star } from "lucide-react";
import { motion } from "motion/react";
import { Fragment, memo, useState } from "react";
import { favoriteSites } from "@/lib/storage";
import { STRATEGIES } from "@/scraper";
import { useMotionPreferences } from "@/ui/components/MotionPreferences";
import { SiteIcon } from "@/ui/components/SiteIcon";
import { Switch } from "@/ui/components/Switch";
import { usePreference } from "@/ui/hooks/usePreference";
import type { SectionProps } from "./SettingsGroup";

const SITES = STRATEGIES.map((site) => ({
    key: site.key,
    name: site.displayName,
    domains: [...new Set(site.domains)],
})).sort((a, b) => a.name.localeCompare(b.name, "en"));

export const SitesSection = memo(function SitesSection({
    disabledSites,
    toggleDisabledSite,
}: Pick<SectionProps["status"], "disabledSites" | "toggleDisabledSite">) {
    const [query, setQuery] = useState("");
    const { reduced } = useMotionPreferences();
    const [error, setError] = useState("");
    const [favorites, saveFavorites] = usePreference<string[] | undefined>(
        favoriteSites,
        undefined,
        setError,
    );
    const pinned = new Set(favorites);
    const term = query.trim().toLowerCase();
    const matches = SITES.filter(
        ({ name, domains }) =>
            name.toLowerCase().includes(term) ||
            domains.some((domain) => domain.includes(term)),
    );
    const favoriteMatches = matches.filter((site) => pinned.has(site.key));
    const otherMatches = matches.filter((site) => !pinned.has(site.key));

    function toggleFavorite(key: string) {
        if (!favorites) return;
        setError("");
        void saveFavorites(
            pinned.has(key)
                ? favorites.filter((site) => site !== key)
                : [...favorites, key],
        );
    }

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
            {error && (
                <p role="alert" className="text-xs text-error">
                    {error}
                </p>
            )}
            {matches.length === 0 && (
                <p className="py-6 text-center text-sm text-on-surface-variant">
                    No matching sites
                </p>
            )}
            {[...favoriteMatches, ...otherMatches].map(
                ({ key, name, domains }, index) => {
                    const enabled = !disabledSites.includes(key);
                    const favorite = pinned.has(key);
                    const heading =
                        index === 0
                            ? "Favorites"
                            : index === favoriteMatches.length
                              ? "Other sites"
                              : null;
                    return (
                        <Fragment key={key}>
                            {favoriteMatches.length > 0 && heading && (
                                <h2 className="mt-1 text-xs font-semibold text-on-surface-variant">
                                    {heading}
                                </h2>
                            )}
                            <motion.article
                                layout={reduced ? false : "position"}
                                layoutDependency={favorites}
                                transition={{ duration: 0.22, ease: "easeOut" }}
                                aria-label={name}
                                className="[content-visibility:auto] [contain-intrinsic-block-size:auto_64px] flex flex-col gap-2.5 rounded-xl border border-outline-variant bg-surface-container p-3"
                            >
                                <div className="flex items-center gap-2">
                                    <SiteIcon domain={domains[0]} />
                                    <h3 className="min-w-0 flex-1 truncate text-sm font-semibold text-on-surface">
                                        {name}
                                    </h3>
                                    <button
                                        type="button"
                                        disabled={!favorites}
                                        aria-pressed={favorite}
                                        aria-label={`Favorite ${name}`}
                                        title={
                                            favorite
                                                ? "Remove from favorites"
                                                : "Add to favorites"
                                        }
                                        onClick={() => toggleFavorite(key)}
                                        className={`flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg hover:bg-surface-high focus-visible:outline-2 focus-visible:outline-primary ${favorite ? "text-amber-400" : "text-on-surface-variant hover:text-amber-400"}`}
                                    >
                                        <Star
                                            size={17}
                                            fill={
                                                favorite
                                                    ? "currentColor"
                                                    : "none"
                                            }
                                            aria-hidden="true"
                                        />
                                    </button>
                                    <span className="shrink-0 text-xs text-on-surface-variant">
                                        {enabled
                                            ? "Presence on"
                                            : "Presence off"}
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
                            </motion.article>
                        </Fragment>
                    );
                },
            )}
        </section>
    );
});
