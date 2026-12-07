import { motion } from "motion/react";
import { useEffect, useState } from "react";
import {
    fetchChangelogs,
    getCachedChangelogs,
    watchChangelogs,
} from "@/domains/changelog";
import type { ChangelogEntry } from "@/shared/api";
import { BrandLogo } from "@/shared/ui/components/BrandLogo";
import { PageShell } from "@/shared/ui/components/PageShell";
import { Panel } from "@/shared/ui/components/Panel";

export default function App() {
    const version = browser.runtime.getManifest().version;
    const [entries, setEntries] = useState<ChangelogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Load cached data immediately
        getCachedChangelogs().then((cached) => {
            if (cached.length > 0) {
                setEntries(cached);
                setLoading(false);
            }
        });

        // Fetch fresh data
        fetchChangelogs({ limit: 20 })
            .then((fetched) => {
                if (fetched) {
                    setEntries(fetched);
                }
                setLoading(false);
            })
            .catch((e) => {
                setError(
                    e instanceof Error ? e.message : "Failed to load changelog",
                );
                setLoading(false);
            });

        // Subscribe to storage changes
        const unwatch = watchChangelogs((newEntries) => {
            setEntries(newEntries);
        });

        return () => unwatch();
    }, []);

    const formatDate = (isoString: string): string => {
        const date = new Date(isoString);
        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const renderChanges = (changes: ChangelogEntry["changes"]) => (
        <div className="space-y-3">
            {changes.added.length > 0 && (
                <div>
                    <h4 className="font-semibold text-success flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-success" />
                        Added
                    </h4>
                    <ul className="ml-6 mt-1 space-y-1 list-disc text-on-surface-variant text-sm">
                        {changes.added.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                </div>
            )}
            {changes.improved.length > 0 && (
                <div>
                    <h4 className="font-semibold text-primary flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                        Improved
                    </h4>
                    <ul className="ml-6 mt-1 space-y-1 list-disc text-on-surface-variant text-sm">
                        {changes.improved.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                </div>
            )}
            {changes.fixed.length > 0 && (
                <div>
                    <h4 className="font-semibold text-error flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-error" />
                        Fixed
                    </h4>
                    <ul className="ml-6 mt-1 space-y-1 list-disc text-on-surface-variant text-sm">
                        {changes.fixed.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );

    if (loading) {
        return (
            <PageShell>
                <div className="max-w-3xl mx-auto">
                    <div className="flex flex-col items-center gap-4 text-center mb-10">
                        <BrandLogo size="lg" showVersion />
                        <h1 className="font-display text-3xl font-bold text-on-surface">
                            What's New
                        </h1>
                        <p className="max-w-md text-lg text-on-surface-variant">
                            Current version: <strong>v{version}</strong>
                        </p>
                    </div>
                    <Panel variant="default" className="py-10">
                        <div className="flex flex-col items-center gap-4 text-center">
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{
                                    duration: 0.8,
                                    repeat: Infinity,
                                    ease: "linear",
                                }}
                                className="h-8 w-8 border-2 border-primary/50 border-t-primary rounded-full"
                            />
                            <p className="text-on-surface-variant">
                                Loading changelog…
                            </p>
                        </div>
                    </Panel>
                </div>
            </PageShell>
        );
    }

    if (error && entries.length === 0) {
        return (
            <PageShell>
                <div className="max-w-3xl mx-auto">
                    <div className="flex flex-col items-center gap-4 text-center mb-10">
                        <BrandLogo size="lg" showVersion />
                        <h1 className="font-display text-3xl font-bold text-on-surface">
                            What's New
                        </h1>
                        <p className="max-w-md text-lg text-on-surface-variant">
                            Current version: <strong>v{version}</strong>
                        </p>
                    </div>
                    <Panel variant="default">
                        <div className="flex flex-col items-center gap-4 py-10 text-center">
                            <svg
                                className="h-12 w-12 text-error/50"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                                />
                            </svg>
                            <h2 className="font-display text-xl font-semibold text-on-surface">
                                Failed to Load Changelog
                            </h2>
                            <p className="max-w-md text-on-surface-variant">
                                {error}
                            </p>
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="rounded-xl border border-outline-variant bg-surface-container px-4 py-2 text-sm font-medium text-on-surface transition-colors hover:border-primary/40"
                            >
                                Retry
                            </button>
                        </div>
                    </Panel>
                </div>
            </PageShell>
        );
    }

    return (
        <PageShell>
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="flex flex-col items-center gap-4 text-center mb-10">
                    <BrandLogo size="lg" showVersion />
                    <h1 className="font-display text-3xl font-bold text-on-surface">
                        What's New
                    </h1>
                    <p className="max-w-md text-lg text-on-surface-variant">
                        Current version: <strong>v{version}</strong>
                    </p>
                </div>

                {/* Changelog Entries */}
                {entries.length === 0 ? (
                    <Panel variant="default">
                        <div className="flex flex-col items-center gap-4 py-10 text-center">
                            <svg
                                className="h-12 w-12 text-on-surface-variant/50"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                            </svg>
                            <h2 className="font-display text-xl font-semibold text-on-surface">
                                No Changelog Entries
                            </h2>
                            <p className="max-w-md text-on-surface-variant">
                                No release notes available yet. Check back
                                later!
                            </p>
                        </div>
                    </Panel>
                ) : (
                    <div className="space-y-6">
                        {entries.map((entry, index) => (
                            <motion.div
                                key={entry.id}
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    delay: index * 0.05,
                                    duration: 0.22,
                                }}
                            >
                                <Panel variant="default">
                                    <div className="flex flex-col gap-4">
                                        <div className="flex items-baseline gap-3 flex-wrap">
                                            <span className="font-mono text-sm px-2.5 py-0.5 rounded-lg bg-primary/10 text-primary border border-primary/20">
                                                v{entry.version}
                                            </span>
                                            <h3 className="font-display text-lg font-semibold text-on-surface">
                                                {entry.title}
                                            </h3>
                                            <span className="text-sm text-on-surface-variant ml-auto">
                                                {formatDate(entry.publishedAt)}
                                            </span>
                                        </div>
                                        {renderChanges(entry.changes)}
                                    </div>
                                </Panel>
                            </motion.div>
                        ))}
                    </div>
                )}

                {/* GitHub Releases Link */}
                <div className="mt-10 text-center">
                    <a
                        href="https://github.com/minkxx/AniKehai/releases"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-outline-variant bg-surface-container px-5 py-3 text-base font-medium text-on-surface transition-colors hover:border-primary/40"
                    >
                        <svg
                            className="h-5 w-5 text-on-surface-variant"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                        </svg>
                        View All Releases on GitHub
                    </a>
                </div>
            </div>
        </PageShell>
    );
}
