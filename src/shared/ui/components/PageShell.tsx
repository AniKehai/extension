import { ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { BrandLogo } from "./BrandLogo";

interface PageShellProps {
    children: ReactNode;
    headerRight?: ReactNode;
    footer?: ReactNode;
}

export function PageShell({ children, headerRight, footer }: PageShellProps) {
    return (
        <div className="min-h-screen flex flex-col bg-surface text-on-surface">
            {/* Sticky Header */}
            <header className="sticky top-0 z-10 w-full border-b border-outline-variant bg-surface/80 backdrop-blur-sm">
                <div className="max-w-5xl mx-auto px-5 py-4 flex items-center justify-between">
                    <BrandLogo size="md" showVersion />
                    {headerRight && (
                        <div className="flex items-center gap-4">
                            {headerRight}
                        </div>
                    )}
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 max-w-5xl mx-auto w-full px-5 py-8">
                {children}
            </main>

            {/* Footer */}
            <footer className="border-t border-outline-variant bg-surface-low">
                <div className="max-w-5xl mx-auto px-5 py-4 text-center text-[11px] text-on-surface-variant">
                    {footer ?? (
                        <>
                            AniKehai · v{browser.runtime.getManifest().version}{" "}
                            <a
                                href="https://discord.gg/anikehai"
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center justify-center gap-1.5 text-primary hover:underline md:hidden"
                            >
                                <ExternalLink size={12} />
                                Discord
                            </a>
                        </>
                    )}
                </div>
            </footer>
        </div>
    );
}
