import { FileText, TriangleAlert } from "lucide-react";
import { motion } from "motion/react";
import { type ReactNode, useEffect, useState } from "react";
import {
    fetchChangelogs,
    getCachedChangelogs,
    watchChangelogs,
} from "@/domains/changelog";
import type { ChangelogEntry } from "@/shared/api";
import { PageShell } from "@/shared/ui/components/PageShell";

/* -------------------------------------------------------------------------- */
/* Change tags                                                                */
/* -------------------------------------------------------------------------- */

type TagKey = "feat" | "fixes" | "chore";

const TAGS: Record<TagKey, { label: string; className: string }> = {
    feat: {
        label: "Feat",
        className:
            "border-primary/40 bg-primary-container text-on-primary-container",
    },
    fixes: {
        label: "Fixes",
        className:
            "border-outline-variant bg-surface-high text-on-surface-variant",
    },
    chore: {
        label: "Chore",
        className:
            "border-outline-variant bg-surface-low text-on-surface-variant",
    },
};

interface ChangeItem {
    tag: TagKey;
    text: string;
}

/** API groups -> design tags: added = Feat, fixed = Fixes, improved = Chore. */
function flattenChanges(changes: ChangelogEntry["changes"]): ChangeItem[] {
    return [
        ...(changes.added ?? []).map((text) => ({
            tag: "feat" as const,
            text,
        })),
        ...(changes.fixed ?? []).map((text) => ({
            tag: "fixes" as const,
            text,
        })),
        ...(changes.improved ?? []).map((text) => ({
            tag: "chore" as const,
            text,
        })),
    ];
}

function formatMonthYear(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
    });
}

function TimelineEntry({
    entry,
    latest,
    last,
}: {
    entry: ChangelogEntry;
    latest: boolean;
    last: boolean;
}) {
    const items = flattenChanges(entry.changes);

    return (
        <motion.article
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className={`grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-12 ${
                last ? "" : "pb-6"
            }`}
        >
            {/* Left: dot, connector, version, date */}
            <div className="flex gap-3 md:col-span-3 md:col-start-1 md:row-start-1">
                <div className="flex flex-col items-center pt-2">
                    <span
                        aria-hidden="true"
                        className={`relative z-10 size-2.5 shrink-0 rounded-full ${
                            latest
                                ? "bg-primary ring-4 ring-primary/15"
                                : "border-2 border-outline bg-surface-high"
                        }`}
                    />
                    {!last && (
                        <div className="relative hidden w-px flex-1 md:block">
                            <div className="absolute -bottom-8 left-0 top-2 w-px bg-outline-variant" />
                        </div>
                    )}
                </div>

                <div className="flex flex-col gap-2 pt-0.5">
                    <div className="flex items-center gap-2">
                        <span className="font-display text-[18px] font-bold leading-6 tracking-[-0.2px] text-on-surface">
                            v{entry.version.replace(/^v/i, "")}
                        </span>
                        {latest && (
                            <span className="inline-flex items-center rounded-full border border-primary/40 bg-primary-container px-2.5 py-0.75 font-sans text-[11px] font-medium leading-3.5 text-on-primary-container">
                                Latest
                            </span>
                        )}
                    </div>
                    <span className="font-sans text-[11px] font-medium leading-3.5 text-on-surface-variant">
                        {formatMonthYear(entry.publishedAt)}
                    </span>
                </div>
            </div>

            {/* Right: card */}
            <div className="flex flex-col gap-3 self-start rounded-2xl border border-outline-variant bg-surface-container p-4 md:col-span-9 md:col-start-4 md:row-start-1">
                <h2 className="font-display text-[16px] font-semibold leading-6 text-on-surface">
                    {entry.title}
                </h2>
                {items.length > 0 && (
                    <ul className="flex flex-col gap-2.5 border-t border-outline-variant pt-3">
                        {items.map((item) => {
                            const tag = TAGS[item.tag];
                            return (
                                <li
                                    key={`${entry.id}-${item.tag}-${item.text}`}
                                    className="flex items-start gap-3"
                                >
                                    <span
                                        className={`w-14 shrink-0 rounded-full border px-px py-0.75 text-center font-sans text-[11px] font-medium leading-3.5 ${tag.className}`}
                                    >
                                        {tag.label}
                                    </span>
                                    <span className="font-sans text-[13px] leading-4.5 text-on-surface">
                                        {item.text}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </motion.article>
    );
}

function StateCard({
    icon,
    children,
}: {
    icon: ReactNode;
    children: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-outline-variant bg-surface-container px-6 py-10 text-center">
            {icon}
            <p className="font-sans text-[13px] leading-4.5 text-on-surface-variant">
                {children}
            </p>
        </div>
    );
}

export default function App() {
    const [entries, setEntries] = useState<ChangelogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let alive = true;

        // Cached data first, then refresh.
        getCachedChangelogs()
            .then((cached) => {
                if (alive && cached.length > 0) {
                    setEntries(cached);
                    setLoading(false);
                }
            })
            .catch(() => {});

        fetchChangelogs({ limit: 20 })
            .then((fetched) => {
                if (!alive) return;
                if (fetched) setEntries(fetched);
                else setError("Couldn't reach the changelog server.");
                setLoading(false);
            })
            .catch((e: unknown) => {
                if (!alive) return;
                setError(
                    e instanceof Error ? e.message : "Failed to load changelog",
                );
                setLoading(false);
            });

        const unwatch = watchChangelogs((next) => {
            if (alive) setEntries(next);
        });

        return () => {
            alive = false;
            unwatch();
        };
    }, []);

    return (
        <PageShell active="changelog" mainClassName="py-12">
            <div className="w-full border-b border-outline-variant pb-4">
                <h1 className="font-display text-[36px] font-bold leading-10.5 tracking-[-0.9px] text-on-surface">
                    Changelog
                </h1>
            </div>

            {entries.length > 0 ? (
                <div className="flex flex-col">
                    {entries.map((entry, i) => (
                        <TimelineEntry
                            key={entry.id}
                            entry={entry}
                            latest={i === 0}
                            last={i === entries.length - 1}
                        />
                    ))}
                </div>
            ) : loading ? (
                <StateCard
                    icon={
                        <div className="size-6 animate-spin rounded-full border-2 border-outline-variant border-t-primary" />
                    }
                >
                    Loading changelog…
                </StateCard>
            ) : error ? (
                <StateCard
                    icon={
                        <TriangleAlert
                            size={24}
                            className="text-error"
                            aria-hidden="true"
                        />
                    }
                >
                    {error}
                </StateCard>
            ) : (
                <StateCard
                    icon={
                        <FileText
                            size={24}
                            className="text-on-surface-variant"
                            aria-hidden="true"
                        />
                    }
                >
                    No changelog entries yet.
                </StateCard>
            )}
        </PageShell>
    );
}
