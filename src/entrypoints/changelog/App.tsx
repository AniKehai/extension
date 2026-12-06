import { BrandLogo } from "@/shared/ui/components/BrandLogo";
import { PageShell } from "@/shared/ui/components/PageShell";
import { Panel } from "@/shared/ui/components/Panel";

export default function App() {
    const version = browser.runtime.getManifest().version;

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

                {/* Placeholder for changelog entries */}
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
                            Changelog Coming Soon
                        </h2>
                        <p className="max-w-md text-on-surface-variant">
                            The dynamic changelog viewer will fetch release
                            notes from the AniKehai backend API and display them
                            here.
                        </p>
                        <p className="text-sm text-on-surface-variant/70">
                            For now, check out our{" "}
                            <a
                                href="https://github.com/minkxx/AniKehai/releases"
                                target="_blank"
                                rel="noreferrer"
                                className="text-primary hover:underline"
                            >
                                GitHub Releases
                            </a>{" "}
                            for the full history.
                        </p>
                    </div>
                </Panel>

                {/* Placeholder for version list */}
                <div className="mt-8 space-y-4">
                    <h3 className="font-display text-lg font-semibold text-on-surface-variant/70 uppercase tracking-wide">
                        Recent Versions
                    </h3>
                    <Panel variant="low" className="text-center py-6">
                        <p className="text-on-surface-variant">
                            Release timeline will appear here once the backend
                            API is connected.
                        </p>
                    </Panel>
                </div>
            </div>
        </PageShell>
    );
}
