import { FileText, TriangleAlert } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import {
    fetchChangelogs,
    getCachedChangelogs,
    watchChangelogs,
} from "@/domains/changelog";
import type { ChangelogEntry } from "@/shared/api";
import { PageShell } from "@/shared/ui/components/PageShell";
import { TimelineEntry } from "./TimelineEntry";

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
