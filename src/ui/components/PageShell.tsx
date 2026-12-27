import { MessagesSquare } from "lucide-react";
import type { ReactNode } from "react";
import { browser } from "wxt/browser";
import { DISCORD_SERVER_URL } from "@/lib/utils";
import { getExtensionVersion } from "@/lib/version";
import { Pill } from "./Pill";

type PageName = "welcome" | "changelog";

interface PageShellProps {
    active: PageName;
    children: ReactNode;
    mainClassName?: string;
}

const WELCOME_URL = browser.runtime.getURL("/welcome.html") as string;
const CHANGELOG_URL = browser.runtime.getURL("/changelog.html") as string;

interface NavLinkProps {
    href: string;
    active: boolean;
    children: ReactNode;
}

function NavLink({ href, active, children }: NavLinkProps) {
    return (
        <a
            href={href}
            aria-current={active ? "page" : undefined}
            className={`font-sans text-[13px] font-semibold leading-4.5 transition-colors ${
                active
                    ? "text-primary"
                    : "text-on-surface-variant hover:text-on-surface"
            }`}
        >
            {children}
        </a>
    );
}

interface FooterLinkProps {
    href: string;
    highlighted?: boolean;
    external?: boolean;
    children: ReactNode;
}

function FooterLink({
    href,
    highlighted = false,
    external = false,
    children,
}: FooterLinkProps) {
    return (
        <a
            href={href}
            {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
            className={`font-sans text-[11px] font-medium leading-3.5 transition-opacity hover:opacity-80 ${
                highlighted ? "text-primary" : "text-on-surface-variant"
            }`}
        >
            {children}
        </a>
    );
}

export function PageShell({
    active,
    children,
    mainClassName = "py-10",
}: PageShellProps) {
    const version = getExtensionVersion();

    return (
        <div className="flex min-h-screen flex-col justify-between bg-surface text-on-surface">
            <div className="flex flex-col">
                {/* Header */}
                <header className="w-full border-b border-outline-variant bg-surface-low">
                    <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className="flex size-9 items-center justify-center">
                                <img
                                    src="/icon/96.png"
                                    alt="AniKehai"
                                    className="size-8 rounded-lg object-cover"
                                />
                            </div>
                            <span className="font-display text-[18px] font-bold leading-6 tracking-[-0.2px] text-on-surface">
                                AniKehai
                            </span>
                            <Pill>v{version}</Pill>
                        </div>

                        <nav
                            aria-label="Site navigation"
                            className="flex items-center gap-4"
                        >
                            <NavLink
                                href={WELCOME_URL}
                                active={active === "welcome"}
                            >
                                Welcome
                            </NavLink>
                            <NavLink
                                href={CHANGELOG_URL}
                                active={active === "changelog"}
                            >
                                Changelog
                            </NavLink>
                            {active === "changelog" && (
                                <a
                                    href={DISCORD_SERVER_URL}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container px-4.25 py-2.25 transition-colors hover:border-primary/40"
                                >
                                    <MessagesSquare
                                        size={15}
                                        className="text-discord"
                                        aria-hidden="true"
                                    />
                                    <span className="font-sans text-[13px] font-semibold leading-4.5 text-on-surface">
                                        Join Discord
                                    </span>
                                </a>
                            )}
                        </nav>
                    </div>
                </header>

                {/* Main */}
                <main
                    className={`mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 ${mainClassName}`}
                >
                    {children}
                </main>
            </div>

            {/* Footer */}
            <footer className="w-full border-t border-outline-variant bg-surface-low">
                <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-6 py-4">
                    <p className="font-sans text-[12px] leading-4 text-on-surface-variant">
                        AniKehai v{version} · Discord Rich Presence for Anime
                    </p>
                    <div className="flex items-center gap-4">
                        {active === "welcome" ? (
                            <FooterLink href={CHANGELOG_URL} highlighted>
                                Changelog
                            </FooterLink>
                        ) : (
                            <FooterLink href={WELCOME_URL} highlighted>
                                Welcome Guide
                            </FooterLink>
                        )}
                        <FooterLink href={DISCORD_SERVER_URL} external>
                            Discord Server
                        </FooterLink>
                    </div>
                </div>
            </footer>
        </div>
    );
}
