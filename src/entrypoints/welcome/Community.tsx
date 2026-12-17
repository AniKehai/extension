import { ExternalLink, MessagesSquare } from "lucide-react";
import { strategies } from "@/domains/scraper";
import { DISCORD_SERVER_URL } from "@/shared/constants";
import { Panel } from "@/shared/ui/components/Panel";
import { Pill } from "@/shared/ui/components/Pill";
import { SectionHeader } from "@/shared/ui/components/SectionHeader";
import { SiteIcon } from "@/shared/ui/components/SiteIcon";

const SUPPORTED_SITES = strategies.map((site) => {
    const domain = (site.domains[0] ?? "").replace(/^www\./, "");
    return {
        name: site.displayName ?? domain,
        domain,
        href: `https://${domain}`,
    };
});
export function JoinDiscord() {
    return (
        <Panel
            padding="lg"
            className="flex w-full flex-wrap items-center justify-between gap-4"
        >
            <div className="flex items-center gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-discord/40 bg-discord/15">
                    <MessagesSquare
                        size={15}
                        className="text-discord"
                        aria-hidden="true"
                    />
                </div>
                <div className="flex flex-col">
                    <h2 className="font-display text-[15px] font-semibold leading-5 tracking-[-0.1px] text-on-surface">
                        Join the community
                    </h2>
                    <p className="font-sans text-[13px] leading-4.5 text-on-surface-variant">
                        Get updates, share feedback, and chat with other
                        AniKehai users.
                    </p>
                </div>
            </div>
            <a
                href={DISCORD_SERVER_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-discord px-6 py-2.5 text-white transition-opacity hover:opacity-90"
            >
                <ExternalLink size={15} aria-hidden="true" />
                <span className="font-sans text-[13px] font-semibold leading-4.5">
                    Join Discord Server
                </span>
            </a>
        </Panel>
    );
}

export function SupportedSites() {
    return (
        <section className="flex w-full flex-col gap-3">
            <SectionHeader
                eyebrow="Compatibility"
                title="Supported Sites"
                badge={<Pill>{SUPPORTED_SITES.length} sites</Pill>}
            />
            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {SUPPORTED_SITES.map((site) => (
                    <a
                        key={site.domain}
                        href={site.href}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex min-w-0 items-center gap-3 rounded-xl border border-outline-variant bg-surface-container p-4 transition-colors hover:border-primary/40 hover:bg-surface-high focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                        <SiteIcon domain={site.domain} size={36} />
                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="truncate font-sans text-sm font-semibold leading-5 text-on-surface">
                                {site.name}
                            </span>
                            <span className="truncate font-sans text-[12px] leading-4 text-on-surface-variant">
                                {site.domain}
                            </span>
                        </div>
                        <ExternalLink
                            size={15}
                            className="shrink-0 text-on-surface-variant transition-colors group-hover:text-primary"
                            aria-hidden="true"
                        />
                    </a>
                ))}
            </div>
        </section>
    );
}
