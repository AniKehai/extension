# Project Context Snapshot

Generated on: Tuesday 08 December 2026 01:47:40 PM IST

## Project Structure

```text
.
├── AGENTS.md
├── BACKEND_API_SPEC.md
├── biome.json
├── .claude
│   └── skills
│       ├── backend-api-contract
│       │   └── SKILL.md
│       ├── discord-gateway
│       │   └── SKILL.md
│       ├── site-scraper
│       │   └── SKILL.md
│       ├── ui-design-system
│       │   └── SKILL.md
│       └── wxt-extension
│           └── SKILL.md
├── CLAUDE.md
├── commitlint.config.ts
├── DESIGN.md
├── .editorconfig
├── .gitattributes
├── .gitignore
├── lefthook.yml
├── LICENSE
├── package.json
├── README.md
├── scripts
│   └── count_downloads.ts
├── src
│   ├── domains
│   │   ├── anilist
│   │   │   ├── api.ts
│   │   │   ├── cache.ts
│   │   │   ├── fallback.ts
│   │   │   └── index.ts
│   │   ├── changelog
│   │   │   ├── client.ts
│   │   │   └── index.ts
│   │   ├── customization
│   │   │   ├── index.ts
│   │   │   └── settings.ts
│   │   ├── discord
│   │   │   ├── assets.ts
│   │   │   ├── auth.ts
│   │   │   ├── gateway.ts
│   │   │   └── index.ts
│   │   ├── leaderboard
│   │   │   ├── client.ts
│   │   │   ├── heartbeat.ts
│   │   │   └── index.ts
│   │   ├── playback
│   │   │   ├── index.ts
│   │   │   └── state.ts
│   │   ├── scraper
│   │   │   ├── config.ts
│   │   │   ├── index.ts
│   │   │   ├── parser.ts
│   │   │   └── sites
│   │   │       ├── anigum.ts
│   │   │       ├── anikoto.ts
│   │   │       ├── animepahe.ts
│   │   │       ├── animex.ts
│   │   │       ├── aniwatch.ts
│   │   │       ├── aniwave.ts
│   │   │       ├── banime.ts
│   │   │       ├── hianime.ts
│   │   │       ├── kaa.ts
│   │   │       ├── miruro.ts
│   │   │       ├── miruro-v2.ts
│   │   │       ├── myanimex.ts
│   │   │       ├── reanime.ts
│   │   │       └── voiranime.ts
│   │   └── telemetry
│   │       ├── batcher.ts
│   │       ├── events.ts
│   │       └── index.ts
│   ├── entrypoints
│   │   ├── background
│   │   │   ├── index.ts
│   │   │   ├── lifecycle.ts
│   │   │   ├── listeners.ts
│   │   │   ├── messages.ts
│   │   │   └── state.ts
│   │   ├── changelog
│   │   │   ├── App.tsx
│   │   │   ├── index.html
│   │   │   └── main.tsx
│   │   ├── content.ts
│   │   ├── popup
│   │   │   ├── App.tsx
│   │   │   ├── components
│   │   │   │   ├── AppShell.tsx
│   │   │   │   ├── IdlePanel.tsx
│   │   │   │   ├── login
│   │   │   │   │   ├── AuthActionFooter.tsx
│   │   │   │   │   ├── BrandingHeader.tsx
│   │   │   │   │   ├── FeatureItem.tsx
│   │   │   │   │   ├── FeatureList.tsx
│   │   │   │   │   ├── HeroSection.tsx
│   │   │   │   │   └── LoginScreen.tsx
│   │   │   │   ├── NowPlayingCard.tsx
│   │   │   │   ├── PrivacyControls.tsx
│   │   │   │   ├── SettingsView.tsx
│   │   │   │   ├── ViewTabs.tsx
│   │   │   │   └── WatchTimeSummary.tsx
│   │   │   ├── index.html
│   │   │   └── main.tsx
│   │   └── welcome
│   │       ├── App.tsx
│   │       ├── index.html
│   │       └── main.tsx
│   └── shared
│       ├── api
│       │   ├── client.ts
│       │   ├── index.ts
│       │   └── types.ts
│       ├── constants.ts
│       ├── logger.ts
│       ├── sanitize.ts
│       ├── storage
│       │   ├── activityEnabled.ts
│       │   ├── backendJwt.ts
│       │   ├── changelogs.ts
│       │   ├── checkActivityInterval.ts
│       │   ├── contentScriptsInjected.ts
│       │   ├── currentAnime.ts
│       │   ├── disabledSites.ts
│       │   ├── index.ts
│       │   ├── installId.ts
│       │   ├── isGatewayReady.ts
│       │   ├── leaderboardOptIn.ts
│       │   ├── leaderboard.ts
│       │   ├── privacyEnabled.ts
│       │   ├── resetActivityTimeout.ts
│       │   ├── showEpisodeTitle.ts
│       │   ├── showProgressBar.ts
│       │   ├── telemetryEnabled.ts
│       │   └── titleAsActivityName.ts
│       ├── types.ts
│       ├── ui
│       │   ├── components
│       │   │   ├── AlertBanner.tsx
│       │   │   ├── Avatar.tsx
│       │   │   ├── BrandLogo.tsx
│       │   │   ├── Button.tsx
│       │   │   ├── decor
│       │   │   │   └── InkDivider.tsx
│       │   │   ├── DiscordIcon.tsx
│       │   │   ├── ExtensionErrorBoundary.tsx
│       │   │   ├── Header.tsx
│       │   │   ├── PageShell.tsx
│       │   │   ├── Panel.tsx
│       │   │   ├── Pill.tsx
│       │   │   ├── SectionHeader.tsx
│       │   │   ├── SectionLabel.tsx
│       │   │   ├── SettingRow.tsx
│       │   │   ├── StatusBadge.tsx
│       │   │   ├── Switch.tsx
│       │   │   └── ToggleSwitch.tsx
│       │   ├── global.css
│       │   ├── hooks
│       │   │   ├── useDiscordUser.ts
│       │   │   └── useExtensionStatus.ts
│       │   └── lib
│       │       └── runtime-messages.ts
│       └── version.ts
├── tsconfig.json
├── v3_PLAN.md
└── wxt.config.ts
```

## File Contents

### `.gitattributes`

```text
* text=auto eol=lf

*.sh text eol=lf
Dockerfile text eol=lf

*.png binary
*.jpg binary
*.ico binary
*.zip binary

```

### `LICENSE`

```text
Copyright 2026 minkxx

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the “Software”), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

```

### `scripts/count_downloads.ts`

```typescript
import * as fs from "node:fs/promises";
import * as process from "node:process";

const REPO = process.env.REPO;
const TOKEN = process.env.GITHUB_TOKEN;
const ADDON_SLUG = process.env.FIREFOX_ADDON_SLUG;

interface GitHubAsset {
    download_count: number;
}

interface GitHubRelease {
    assets: GitHubAsset[];
}

interface AMOAddonResponse {
    weekly_downloads?: number;
    average_daily_users?: number;
}

async function githubDownloads(): Promise<number> {
    if (!REPO) {
        throw new Error("Environment variable REPO is required");
    }

    const headers: Record<string, string> = {
        Accept: "application/vnd.github+json",
        "User-Agent": "Node.js Script",
    };

    if (TOKEN) {
        headers.Authorization = `Bearer ${TOKEN}`;
    }

    let total = 0;
    let page = 1;

    while (true) {
        const url = `https://api.github.com/repos/${REPO}/releases?per_page=100&page=${page}`;
        const res = await fetch(url, { headers });

        if (!res.ok) {
            throw new Error(`GitHub API HTTP error! Status: ${res.status}`);
        }

        const releases = (await res.json()) as GitHubRelease[];
        if (!releases.length) {
            break;
        }

        for (const rel of releases) {
            total += rel.assets.reduce(
                (sum, asset) => sum + asset.download_count,
                0,
            );
        }

        page++;
    }

    return total;
}

async function firefoxStats(): Promise<[number, number]> {
    if (!ADDON_SLUG) {
        return [0, 0];
    }

    const url = `https://addons.mozilla.org/api/v5/addons/addon/${ADDON_SLUG}/`;
    const res = await fetch(url);

    if (!res.ok) {
        throw new Error(`AMO API HTTP error! Status: ${res.status}`);
    }

    const data = (await res.json()) as AMOAddonResponse;
    return [data.weekly_downloads ?? 0, data.average_daily_users ?? 0];
}

function formatNum(val: number): string {
    if (val >= 1_000_000) {
        return `${(val / 1_000_000).toFixed(1)}M`;
    }
    if (val >= 1_000) {
        return `${(val / 1_000).toFixed(1)}k`;
    }
    return val.toString();
}

function buildBlock(
    ghTotal: number,
    ffWeekly: number,
    ffUsers: number,
): string {
    const ghStr = formatNum(ghTotal);
    const ffWeeklyStr = formatNum(ffWeekly);
    const ffUsersStr = formatNum(ffUsers);

    const ghBadge = `![GitHub Downloads](https://img.shields.io/badge/github_downloads-${ghStr}-blue?style=flat&labelColor=555555)`;
    const ffWeeklyBadge = `![Firefox Weekly Downloads](https://img.shields.io/badge/firefox_weekly_downloads-${ffWeeklyStr}-blue?style=flat&labelColor=555555)`;
    const ffUsersBadge = `![Firefox Active Users](https://img.shields.io/badge/firefox_active_users-${ffUsersStr}-blue?style=flat&labelColor=555555)`;

    return [
        "<!-- DOWNLOADS:START -->",
        ghBadge,
        ffWeeklyBadge,
        ffUsersBadge,
        "<!-- DOWNLOADS:END -->",
    ].join("\n");
}

async function main(): Promise<void> {
    try {
        const ghTotal = await githubDownloads();
        const [ffWeekly, ffUsers] = ADDON_SLUG ? await firefoxStats() : [0, 0];

        let readme = await fs.readFile("README.md", "utf-8");

        const pattern =
            /<!-- DOWNLOADS:START -->[\s\S]*?<!-- DOWNLOADS:END -->/;
        if (!pattern.test(readme)) {
            console.error(
                "Markers <!-- DOWNLOADS:START --> and <!-- DOWNLOADS:END --> not found in README.md",
            );
            process.exit(1);
        }

        const newBlock = buildBlock(ghTotal, ffWeekly, ffUsers);
        readme = readme.replace(pattern, newBlock);

        await fs.writeFile("README.md", readme, "utf-8");
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

main();
```

### `src/entrypoints/popup/components/login/HeroSection.tsx`

```typescript
import { motion } from "motion/react";

export function HeroSection() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.1 }}
            className="flex flex-col items-center gap-1 w-full"
        >
            <div className="relative shrink-0 size-16">
                <img
                    src="/wxt.svg"
                    alt="anikehai logo"
                    className="h-full w-full flex items-center justify-center"
                    aria-hidden="true"
                />
            </div>
            <h1 className="font-display font-bold text-[22px] tracking-[-0.3px] text-on-surface leading-7 text-center">
                Connect Discord
            </h1>
            <p className="font-sans font-normal text-[13px] text-on-surface-variant leading-4.5 text-center whitespace-nowrap">
                Broadcast what you're watching as Rich Presence.
            </p>
        </motion.div>
    );
}

```

### `src/entrypoints/popup/components/login/FeatureItem.tsx`

```typescript
import { motion } from "motion/react";
import type { ReactNode } from "react";

interface FeatureItemProps {
    icon: ReactNode;
    title: string;
    delay?: number;
}

export function FeatureItem({ icon, title, delay = 0 }: FeatureItemProps) {
    return (
        <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, ease: "easeOut", delay }}
            className="flex w-full items-center gap-3 rounded-[12px] border border-outline-variant bg-surface-container p-3.25"
        >
            <div className="shrink-0 size-3.75 text-primary">{icon}</div>
            <p className="font-sans font-normal text-[12px] text-on-surface leading-4 whitespace-nowrap">
                {title}
            </p>
        </motion.div>
    );
}

```

### `src/entrypoints/popup/components/login/FeatureList.tsx`

```typescript
import { BarChart, Tv, Zap } from "lucide-react";
import { motion } from "motion/react";
import { FeatureItem } from "./FeatureItem";

const features = [
    {
        icon: <Zap size={15} strokeWidth={2} />,
        title: "Auto-syncs across 14 supported anime sites",
    },
    {
        icon: <Tv size={15} strokeWidth={2} />,
        title: "Live anime title, episode, and progress bar",
    },
    {
        icon: <BarChart size={15} strokeWidth={2} />,
        title: "Weekly watchtime tracking & server leaderboard",
    },
];

export function FeatureList() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.2 }}
            className="flex flex-col gap-2 w-full"
        >
            {features.map((feature, index) => (
                <FeatureItem
                    key={feature.title}
                    icon={feature.icon}
                    title={feature.title}
                    delay={0.1 + index * 0.08}
                />
            ))}
        </motion.div>
    );
}

```

### `src/entrypoints/popup/components/login/AuthActionFooter.tsx`

```typescript
import { Link } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/shared/ui/components/Button";

interface AuthActionFooterProps {
    onConnect: () => void;
    isConnecting: boolean;
}

export function AuthActionFooter({
    onConnect,
    isConnecting,
}: AuthActionFooterProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.3 }}
            className="flex w-full items-center justify-center"
        >
            <Button
                variant="discord"
                size="lg"
                onClick={onConnect}
                disabled={isConnecting}
                isLoading={isConnecting}
                loadingText="Connecting…"
                leadingIcon={
                    <Link size={15} strokeWidth={2} className="text-white" />
                }
                className="w-full shrink-0 px-4 py-3 text-[13px] text-white"
            >
                Link with Discord
            </Button>
        </motion.div>
    );
}

```

### `src/entrypoints/popup/components/login/LoginScreen.tsx`

```typescript
import { motion } from "motion/react";
import { AlertBanner } from "@/shared/ui/components/AlertBanner";
import { AuthActionFooter } from "./AuthActionFooter";
import { BrandingHeader } from "./BrandingHeader";
import { FeatureList } from "./FeatureList";
import { HeroSection } from "./HeroSection";

interface LoginScreenProps {
    onConnect: () => void;
    isConnecting: boolean;
    error: string | null;
}

export function LoginScreen({
    onConnect,
    isConnecting,
    error,
}: LoginScreenProps) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="flex h-full w-full flex-col bg-surface px-6 py-4"
        >
            <BrandingHeader />
            <div className="flex-1 flex flex-col items-center justify-center gap-6 w-full min-h-px">
                <HeroSection />
                <FeatureList />
                {error && (
                    <AlertBanner
                        variant="error"
                        title="Unable to connect"
                        description={error}
                    />
                )}
                <AuthActionFooter
                    onConnect={onConnect}
                    isConnecting={isConnecting}
                />
            </div>
        </motion.div>
    );
}

```

### `src/entrypoints/popup/components/login/BrandingHeader.tsx`

```typescript
import { motion } from "motion/react";
import { getExtensionVersion } from "@/shared/version";

export function BrandingHeader() {
    const version = getExtensionVersion();

    return (
        <motion.header
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex w-full items-center justify-between border-b border-outline-variant pb-3.25"
        >
            <div className="flex items-center gap-3">
                <span className="font-display font-bold text-[18px] tracking-[-0.2px] text-on-surface leading-0 whitespace-nowrap">
                    AniKehai
                </span>
                <div className="flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container px-2.25 py-1.75">
                    <div
                        className="bg-outline rounded-full size-1.25"
                        aria-hidden="true"
                    />
                    <span className="font-sans font-semibold text-[11px] tracking-[0.4px] text-on-surface-variant leading-0 whitespace-nowrap">
                        Not Linked
                    </span>
                </div>
            </div>
            <div className="rounded-full border border-outline-variant bg-surface-container px-3">
                <span className="font-mono font-medium text-[10px] text-on-surface-variant leading-0 whitespace-nowrap">
                    {version ? `v${version}` : "—"}
                </span>
            </div>
        </motion.header>
    );
}

```

### `src/entrypoints/popup/components/AppShell.tsx`

```typescript
import { AnimatePresence, motion } from "motion/react";
import { Header } from "@/shared/ui/components/Header";
import type { ExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";
import { IdlePanel } from "./IdlePanel";
import { NowPlayingCard } from "./NowPlayingCard";
import { PrivacyControls } from "./PrivacyControls";
import { SettingsView } from "./SettingsView";
import { ViewTabs } from "./ViewTabs";
import { WatchTimeSummary } from "./WatchTimeSummary";

interface AppShellProps {
    status: ExtensionStatus;
}

export function AppShell({ status }: AppShellProps) {
    const connectionState = !status.isAuthenticated
        ? "offline"
        : status.isGatewayReady
          ? "live"
          : "connecting";

    return (
        <div className="flex h-full flex-col gap-3 bg-surface px-6 py-4">
            <div className="flex shrink-0 flex-col gap-2 border-b border-outline-variant pb-3">
                <Header state={connectionState} />
                <ViewTabs view={status.view} onChange={status.setView} />
            </div>

            <div className="-mr-6 -mb-4 flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto pr-4 pb-4 scrollbar-gutter-stable">
                <AnimatePresence mode="wait" initial={false}>
                    {status.view === "home" ? (
                        <motion.div
                            key="home"
                            initial={{ opacity: 0, x: -16 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -16 }}
                            transition={{ duration: 0.22, ease: "easeOut" }}
                            className="flex min-h-0 flex-1 flex-col gap-3"
                        >
                            {status.currentAnime ? (
                                <NowPlayingCard anime={status.currentAnime} />
                            ) : (
                                <IdlePanel />
                            )}
                            <PrivacyControls status={status} />
                            <WatchTimeSummary />
                        </motion.div>
                    ) : (
                        <motion.div
                            key={status.view}
                            initial={{ opacity: 0, x: 16 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 16 }}
                            transition={{ duration: 0.22, ease: "easeOut" }}
                            className="flex flex-col"
                        >
                            <SettingsView
                                status={status}
                                section={status.view}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

```

### `src/entrypoints/popup/components/IdlePanel.tsx`

```typescript
import { MonitorPlay } from "lucide-react";

export function IdlePanel() {
    return (
        <article className="relative flex h-44.5 w-full shrink-0 flex-col items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-container px-4">
            <div className="flex size-12 items-center justify-center rounded-full border border-outline-variant bg-surface-high">
                <MonitorPlay
                    size={22}
                    strokeWidth={1.75}
                    className="text-on-surface-variant"
                    aria-hidden="true"
                />
            </div>

            <div className="flex flex-col items-center gap-1 text-center">
                <p className="font-display font-semibold text-[15px] leading-5 tracking-[-0.1px] text-on-surface whitespace-nowrap">
                    Nothing Playing
                </p>
                <p className="font-sans font-normal text-[12px] leading-4 text-on-surface-variant">
                    Open any supported anime site to start syncing.
                </p>
            </div>

            <div className="absolute top-4 right-4 flex items-center gap-1 rounded-full border border-outline-variant bg-surface-high px-2.5 py-0.5">
                <span className="size-1.5 shrink-0 rounded-full bg-idle" />
                <span className="font-sans font-semibold text-[11px] leading-3.5 tracking-[0.4px] text-on-surface-variant whitespace-nowrap">
                    IDLE
                </span>
            </div>
        </article>
    );
}

```

### `src/entrypoints/popup/components/NowPlayingCard.tsx`

```typescript
import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import type { AnimeState } from "@/shared/types";

interface NowPlayingCardProps {
    anime: AnimeState;
}

function formatSiteName(siteKey?: string | null): string {
    if (!siteKey) return "Unknown Site";

    return siteKey
        .split("-")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
}

function formatTime(ms: number): string {
    const totalSeconds = Math.floor(Math.max(0, ms) / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = (n: number) => String(n).padStart(2, "0");

    if (hours > 0) {
        return `${hours}:${pad(minutes)}:${pad(seconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}`;
}

export function NowPlayingCard({ anime }: NowPlayingCardProps) {
    const [imageFailed, setImageFailed] = useState(false);
    const [_tick, setTick] = useState(0);

    // Smoothly tick elapsed progress every 1s from the last published state
    // without polling the background service worker.
    useEffect(() => {
        if (anime.isPaused || !anime.durationMs || !anime.updatedAt) return;
        const id = setInterval(() => setTick((t) => t + 1), 1000);
        return () => clearInterval(id);
    }, [anime.isPaused, anime.durationMs, anime.updatedAt]);

    const now = anime.updatedAt ? Date.now() - anime.updatedAt : 0;
    const displayCurrentMs = anime.isPaused
        ? anime.currentMs
        : Math.min(anime.currentMs + now, anime.durationMs);
    const durationMs = anime.durationMs;
    const progressPercent =
        durationMs > 0
            ? Math.min(100, (displayCurrentMs / durationMs) * 100)
            : 0;

    const showProgress = anime.showProgress !== false;

    const episode =
        anime.episode + (anime.episodeName ? `: ${anime.episodeName}` : "");
    const siteName = anime.siteName || formatSiteName(anime.siteKey);

    return (
        <article className="relative flex h-44.5 w-full shrink-0 flex-col justify-center rounded-lg border border-outline-variant bg-surface-container p-4">
            <div className="flex items-center gap-4">
                <div className="h-36 w-24 shrink-0 overflow-clip rounded-md border border-outline-variant bg-surface-high">
                    {anime.coverUrl && !imageFailed ? (
                        <img
                            src={anime.coverUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            onError={() => setImageFailed(true)}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="grid h-full w-full place-items-center px-3 text-center text-[10px] text-on-surface-variant">
                            No cover art yet
                        </div>
                    )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="truncate font-sans font-semibold text-[11px] leading-3.5 tracking-[0.4px] text-primary">
                        {siteName}
                    </p>
                    <h3 className="truncate font-display font-bold text-[22px] leading-7 tracking-[-0.3px] text-on-surface">
                        {anime.title}
                    </h3>
                    <p className="truncate font-sans font-normal text-[13px] leading-4.5 text-on-surface-variant">
                        {episode}
                    </p>

                    {showProgress && (
                        <div className="flex items-center gap-2 pt-2">
                            <span className="font-sans font-medium text-[11px] leading-3.5 text-on-surface-variant tabular-nums whitespace-nowrap">
                                {formatTime(displayCurrentMs)}
                            </span>
                            <div className="h-1.5 flex-1 overflow-clip rounded-full bg-surface-high">
                                <div
                                    className="h-full rounded-full bg-primary"
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>
                            <span className="font-sans font-medium text-[11px] leading-3.5 text-on-surface-variant tabular-nums whitespace-nowrap">
                                {formatTime(durationMs)}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {anime.isPaused ? (
                <div className="absolute top-4 right-4 flex items-center gap-1 rounded-full border border-outline-variant bg-surface-high px-2.5 py-0.5">
                    <Pause
                        size={10}
                        strokeWidth={2.5}
                        className="fill-current text-on-surface-variant"
                        aria-hidden="true"
                    />
                    <span className="font-sans font-semibold text-[11px] leading-3.5 tracking-[0.4px] text-on-surface whitespace-nowrap">
                        PAUSED
                    </span>
                </div>
            ) : (
                <div className="absolute top-4 right-4 flex items-center gap-1 rounded-full border border-primary/40 bg-primary/15 px-2.5 py-0.5">
                    <Play
                        size={10}
                        strokeWidth={2.5}
                        className="fill-current text-primary"
                        aria-hidden="true"
                    />
                    <span className="font-sans font-semibold text-[11px] leading-3.5 tracking-[0.4px] text-primary whitespace-nowrap">
                        PLAYING
                    </span>
                </div>
            )}
        </article>
    );
}

```

### `src/entrypoints/popup/components/PrivacyControls.tsx`

```typescript
import { CircleMinus, EyeOff } from "lucide-react";
import { SectionLabel } from "@/shared/ui/components/SectionLabel";
import { ToggleSwitch } from "@/shared/ui/components/ToggleSwitch";
import type { ExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";

interface PrivacyControlsProps {
    status: ExtensionStatus;
}

export function PrivacyControls({ status }: PrivacyControlsProps) {
    const { privacyEnabled, activityEnabled, togglePrivacy, toggleActivity } =
        status;

    return (
        <section className="flex flex-col gap-2">
            <SectionLabel>Privacy</SectionLabel>
            <ToggleSwitch
                icon={EyeOff}
                iconClassName="text-primary"
                label="Go Incognito"
                description="Pause presence locally"
                checked={privacyEnabled}
                onChange={togglePrivacy}
            />
            <ToggleSwitch
                icon={CircleMinus}
                iconClassName="text-on-surface-variant"
                label="Hide Activity"
                description="Appear offline on Discord"
                checked={!activityEnabled}
                onChange={(hidden) => toggleActivity(!hidden)}
            />
        </section>
    );
}

```

### `src/entrypoints/popup/components/ViewTabs.tsx`

```typescript
import {
    CirclePlay,
    Globe,
    type LucideIcon,
    SlidersHorizontal,
    User,
} from "lucide-react";
import type { ViewName } from "@/shared/types";

interface TabConfig {
    view: ViewName;
    label: string;
    icon: LucideIcon;
}

const tabs: TabConfig[] = [
    { view: "home", label: "Now", icon: CirclePlay },
    { view: "presence", label: "Presence", icon: SlidersHorizontal },
    { view: "sites", label: "Sites", icon: Globe },
    { view: "account", label: "Account", icon: User },
];

interface ViewTabsProps {
    view: ViewName;
    onChange: (view: ViewName) => void;
}

export function ViewTabs({ view, onChange }: ViewTabsProps) {
    return (
        <nav aria-label="Extension views">
            <div
                role="tablist"
                className="flex items-start gap-1 rounded-full border border-outline-variant bg-surface-container p-1"
            >
                {tabs.map((tab) => {
                    const active = tab.view === view;

                    return (
                        <button
                            key={tab.view}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => onChange(tab.view)}
                            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 font-sans font-semibold text-[11px] leading-3.5 tracking-[0.4px] whitespace-nowrap transition-colors ${
                                active
                                    ? "bg-primary-container text-on-primary-container"
                                    : "text-on-surface-variant hover:text-on-surface"
                            }`}
                        >
                            <tab.icon
                                size={13}
                                strokeWidth={2}
                                aria-hidden="true"
                            />
                            {tab.label}
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}

```

### `src/entrypoints/popup/components/WatchTimeSummary.tsx`

```typescript
import { ChartNoAxesColumn, Clock, type LucideIcon } from "lucide-react";
import { SectionLabel } from "@/shared/ui/components/SectionLabel";
import { useExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";

function formatWatchTime(seconds?: number): string {
    if (seconds === undefined || seconds === null) return "—";

    const totalMinutes = Math.floor(Math.max(0, seconds) / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

interface StatCardProps {
    label: string;
    icon: LucideIcon;
    iconClassName: string;
    value: string;
    valueClassName: string;
}

function StatCard({
    label,
    icon: Icon,
    iconClassName,
    value,
    valueClassName,
}: StatCardProps) {
    return (
        <div className="flex h-full min-w-0 flex-1 flex-col rounded-lg border border-outline-variant bg-surface-container p-3">
            <div className="flex items-center justify-between">
                <SectionLabel>{label}</SectionLabel>
                <Icon size={15} className={iconClassName} aria-hidden="true" />
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center">
                <p
                    className={`font-display font-bold text-[28px] leading-8.5 tracking-[-0.7px] tabular-nums whitespace-nowrap ${valueClassName}`}
                >
                    {value}
                </p>
            </div>
        </div>
    );
}

export function WatchTimeSummary() {
    const { userStats } = useExtensionStatus();

    const todaySeconds = userStats?.stats.daily.watchSeconds ?? 0;
    const weekSeconds = userStats?.stats.weekly.watchSeconds ?? 0;

    return (
        <section className="flex min-h-0 flex-1 flex-col gap-2">
            <SectionLabel>Watchtime</SectionLabel>
            <div className="flex min-h-0 flex-1 gap-3">
                <StatCard
                    label="Today"
                    icon={Clock}
                    iconClassName="text-on-surface-variant"
                    value={formatWatchTime(todaySeconds)}
                    valueClassName="text-on-surface"
                />
                <StatCard
                    label="This week"
                    icon={ChartNoAxesColumn}
                    iconClassName="text-primary"
                    value={formatWatchTime(weekSeconds)}
                    valueClassName="text-primary"
                />
            </div>
        </section>
    );
}

```

### `src/entrypoints/popup/components/SettingsView.tsx`

```typescript
import { ExternalLink, Link, LogOut, Trophy } from "lucide-react";
import { motion } from "motion/react";
import { strategies } from "@/domains/scraper";
import { DISCORD_SERVER_URL } from "@/shared/constants";
import type { ViewName } from "@/shared/types";
import { Avatar } from "@/shared/ui/components/Avatar";
import { Panel } from "@/shared/ui/components/Panel";
import { SectionLabel } from "@/shared/ui/components/SectionLabel";
import { SettingRow } from "@/shared/ui/components/SettingRow";
import { ToggleSwitch } from "@/shared/ui/components/ToggleSwitch";
import { useDiscordUser } from "@/shared/ui/hooks/useDiscordUser";
import type { ExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";
import { getExtensionVersion } from "@/shared/version";

type SettingsSection = Exclude<ViewName, "home">;

interface SettingsViewProps {
    status: ExtensionStatus;
    section: SettingsSection;
}

interface SectionProps {
    status: ExtensionStatus;
}

const SECONDS_OPTIONS = [1, 2, 3, 4, 5, 10, 15];

const SELECT_CLASS =
    "h-7 shrink-0 cursor-pointer appearance-none rounded-md border border-outline-variant bg-surface-high px-2.5 text-center font-mono text-[12px] text-on-surface transition-colors hover:border-primary/40 focus:outline-none focus:ring-1 focus:ring-primary/50";

function Group({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section className="flex flex-col gap-2">
            <SectionLabel>{title}</SectionLabel>
            {children}
        </section>
    );
}

function SecondsSelect({
    label,
    value,
    onChange,
}: {
    label: string;
    value: number;
    onChange: (next: number) => void;
}) {
    return (
        <select
            aria-label={label}
            value={value}
            onChange={(e) => onChange(parseInt(e.target.value, 10))}
            className={SELECT_CLASS}
        >
            {SECONDS_OPTIONS.map((val) => (
                <option key={val} value={val}>
                    {val}s
                </option>
            ))}
        </select>
    );
}

function PresenceSection({ status }: SectionProps) {
    return (
        <>
            <Group title="Presence Customization">
                <ToggleSwitch
                    checked={status.showEpisodeTitle}
                    onChange={status.toggleShowEpisodeTitle}
                    label="Show Episode Title"
                    description="Display episode number and title"
                />
                <ToggleSwitch
                    checked={status.showProgressBar}
                    onChange={status.toggleShowProgressBar}
                    label="Show Progress Bar"
                    description="Display timestamps and progress on Discord"
                />
                <ToggleSwitch
                    checked={status.titleAsActivityName}
                    onChange={status.toggleTitleAsActivityName}
                    label="Anime Title as Activity"
                    description='Show "Watching <Anime Title>"'
                />
            </Group>

            <Group title="Advanced">
                <SettingRow
                    label="Clear Status After"
                    description="Delay before removing your status"
                >
                    <SecondsSelect
                        label="Clear status after"
                        value={status.resetActivityTimeout}
                        onChange={status.updateResetActivityTimeout}
                    />
                </SettingRow>
                <SettingRow
                    label="Update Status Every"
                    description="How often progress refreshes"
                >
                    <SecondsSelect
                        label="Update status every"
                        value={status.checkActivityInterval}
                        onChange={status.updateCheckActivityInterval}
                    />
                </SettingRow>
            </Group>
        </>
    );
}

function SitesSection({ status }: SectionProps) {
    return (
        <Group title="Site Controls">
            {strategies.map((strategy) => {
                const key = (strategy as typeof strategy & { key: string }).key;
                const displayName =
                    strategy.displayName ??
                    key
                        .split("-")
                        .map(
                            (part) =>
                                part.charAt(0).toUpperCase() + part.slice(1),
                        )
                        .join(" ");
                const isDisabled = status.disabledSites.includes(key);

                return (
                    <ToggleSwitch
                        key={key}
                        checked={!isDisabled}
                        onChange={() => status.toggleDisabledSite(key)}
                        label={displayName}
                        description={
                            isDisabled
                                ? "Presence paused on this site"
                                : "Presence updates on this site"
                        }
                    />
                );
            })}
        </Group>
    );
}

function formatWatchTime(seconds: number): string {
    const totalMinutes = Math.floor(Math.max(0, seconds) / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function StatRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-center justify-between text-sm">
            <span className="text-on-surface-variant">{label}</span>
            <span className="font-mono font-semibold text-on-surface">
                {value}
            </span>
        </div>
    );
}

function AccountSection({ status }: SectionProps) {
    const { displayName, user } = useDiscordUser();
    const username = user?.username ?? "";
    const version = getExtensionVersion();
    const userStats = status.userStats;

    return (
        <>
            <div className="flex items-center justify-between gap-3 rounded-lg border border-outline-variant bg-surface-container px-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                    <Avatar user={user} size="md" />
                    <div className="min-w-0">
                        <p className="truncate font-sans font-semibold text-[13px] leading-4.5 text-on-surface">
                            {displayName}
                        </p>
                        <p className="truncate font-sans text-[12px] leading-4 text-on-surface-variant">
                            @{username}
                        </p>
                    </div>
                </div>
                <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={status.logout}
                    className="flex shrink-0 items-center gap-1.5 rounded-md border border-error/30 bg-error/10 px-3 py-1.5 font-sans font-semibold text-[11px] text-error transition-colors hover:bg-error/20"
                >
                    <LogOut size={12} />
                    Log out
                </motion.button>
            </div>

            {userStats && (
                <Group title="Your Stats">
                    <Panel variant="default" className="space-y-2">
                        <div className="flex items-center gap-2 text-sm font-semibold text-on-surface">
                            <Trophy size={15} className="text-amber" />
                            <span>Leaderboard Rank</span>
                        </div>
                        <StatRow
                            label="Daily Rank"
                            value={
                                userStats.stats.daily.rank
                                    ? `#${userStats.stats.daily.rank}`
                                    : "—"
                            }
                        />
                        <StatRow
                            label="Weekly Rank"
                            value={
                                userStats.stats.weekly.rank
                                    ? `#${userStats.stats.weekly.rank}`
                                    : "—"
                            }
                        />
                        <StatRow
                            label="Monthly Rank"
                            value={
                                userStats.stats.monthly.rank
                                    ? `#${userStats.stats.monthly.rank}`
                                    : "—"
                            }
                        />
                        <StatRow
                            label="All Time Rank"
                            value={
                                userStats.stats.allTime.rank
                                    ? `#${userStats.stats.allTime.rank}`
                                    : "—"
                            }
                        />
                        <div className="border-t border-outline-variant pt-2" />
                        <div className="flex items-center gap-2 text-sm font-semibold text-on-surface">
                            <span>Watch Time</span>
                        </div>
                        <StatRow
                            label="Today"
                            value={formatWatchTime(
                                userStats.stats.daily.watchSeconds,
                            )}
                        />
                        <StatRow
                            label="This Week"
                            value={formatWatchTime(
                                userStats.stats.weekly.watchSeconds,
                            )}
                        />
                        <StatRow
                            label="This Month"
                            value={formatWatchTime(
                                userStats.stats.monthly.watchSeconds,
                            )}
                        />
                        <StatRow
                            label="All Time"
                            value={formatWatchTime(
                                userStats.stats.allTime.watchSeconds,
                            )}
                        />
                    </Panel>
                </Group>
            )}

            <Group title="Leaderboard">
                <ToggleSwitch
                    checked={status.leaderboardOptIn}
                    onChange={status.toggleLeaderboardOptIn}
                    label="Weekly Leaderboard"
                    description="Share anonymized watch time (needs Discord server membership)"
                />
            </Group>

            <Group title="Diagnostics">
                <ToggleSwitch
                    checked={status.telemetryEnabled}
                    onChange={status.toggleTelemetryEnabled}
                    label="Usage & Crash Diagnostics"
                    description="Anonymous stats and errors. No personal data, Discord info or URLs"
                />
            </Group>

            <a
                href={DISCORD_SERVER_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-md border border-outline-variant bg-surface-container px-3 py-2 font-sans font-semibold text-[13px] text-on-surface transition-colors hover:border-primary/40"
            >
                <span className="flex items-center gap-3">
                    <Link size={15} className="text-discord" />
                    Join Our Discord Server
                </span>
                <ExternalLink size={13} className="text-on-surface-variant" />
            </a>

            <Group title="About">
                <SettingRow label="AniKehai" description="Version">
                    <span className="rounded-full border border-outline-variant bg-surface-high px-2.5 py-0.5 font-mono text-[11px] text-on-surface-variant">
                        {version ? `v${version}` : "—"}
                    </span>
                </SettingRow>
            </Group>
        </>
    );
}

export function SettingsView({ status, section }: SettingsViewProps) {
    return (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
            {section === "presence" && <PresenceSection status={status} />}
            {section === "sites" && <SitesSection status={status} />}
            {section === "account" && <AccountSection status={status} />}
        </div>
    );
}

```

### `src/entrypoints/popup/index.html`

```html
<!doctype html>
<html lang="en" data-surface="popup">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AniKehai</title>
    <meta name="manifest.type" content="browser_action" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="./main.tsx"></script>
  </body>
</html>
```

### `src/entrypoints/popup/main.tsx`

```typescript
import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "@/shared/ui/global.css";
import { logger } from "@/shared/logger";
import { ExtensionErrorBoundary } from "@/shared/ui/components/ExtensionErrorBoundary";

const rootElement = document.getElementById("root");

if (!rootElement) {
    throw new Error("Failed to mount popup root element.");
}

// Set logger entrypoint
logger.setEntrypoint("popup");

ReactDOM.createRoot(rootElement).render(
    <StrictMode>
        <ExtensionErrorBoundary entrypoint="popup">
            <App />
        </ExtensionErrorBoundary>
    </StrictMode>,
);

```

### `src/entrypoints/popup/App.tsx`

```typescript
import { AnimatePresence, motion } from "motion/react";
import { useExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";
import { AppShell } from "./components/AppShell";
import { LoginScreen } from "./components/login/LoginScreen";

export default function App() {
    const status = useExtensionStatus();

    if (status.isBootstrapping) {
        return (
            <div className="flex h-full w-full items-center justify-center bg-surface">
                <motion.div
                    className="h-8 w-8 rounded-full border-2 border-outline-variant border-t-primary"
                    animate={{ rotate: 360 }}
                    transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        ease: "linear",
                    }}
                />
            </div>
        );
    }

    return (
        <AnimatePresence mode="wait" initial={false}>
            {status.isAuthenticated ? (
                <motion.div
                    key="app-shell"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="flex h-full w-full flex-col bg-surface"
                >
                    <AppShell status={status} />
                </motion.div>
            ) : (
                <motion.div
                    key="login-screen"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="flex h-full w-full flex-col bg-surface"
                >
                    <LoginScreen
                        onConnect={status.login}
                        isConnecting={status.isAuthLoading}
                        error={status.error}
                    />
                </motion.div>
            )}
        </AnimatePresence>
    );
}

```

### `src/entrypoints/background/messages.ts`

```typescript
import { fetchAniListCoverByTitle, fetchAnilistCover } from "@/domains/anilist";
import {
    clearCachedDiscordUser,
    fetchDiscordUser,
    loginWithDiscord,
} from "@/domains/discord";
import {
    clearAnimeState,
    getRawState,
    hasActiveSession,
} from "@/domains/playback";
import { logger } from "@/shared/logger";
import {
    activityEnabled,
    currentAnimeState,
    privacyEnabled,
} from "@/shared/storage";
import type { RuntimeMessage } from "@/shared/types";
import {
    activityTimeout,
    authState,
    clearPresence,
    gateway,
    handleInfoUpdate,
    handleStopped,
    handleTimeUpdate,
    publishPresence,
    reinjectContentScripts,
    settingsReady,
    settingsState,
} from "./state";

export function setupMessageListener(): void {
    browser.runtime.onMessage.addListener(
        (message: RuntimeMessage, sender, sendResponse) => {
            const handleMessage = async () => {
                await settingsReady;

                if (message.type === "INFO_UPDATE") {
                    await handleInfoUpdate(message, sender);
                    return;
                }

                if (message.type === "TIME_UPDATE") {
                    await handleTimeUpdate(message, sender);
                    return;
                }

                if (message.type === "STOPPED") {
                    await handleStopped(message, sender);
                    return;
                }

                if (message.type === "LOGIN_DISCORD") {
                    await browser.storage.local.remove("auth_error");

                    try {
                        const result = await loginWithDiscord();
                        if (result.status === "token") {
                            await gateway.connect();
                            sendResponse({ status: "token" });
                        } else {
                            sendResponse(result);
                        }
                    } catch (err) {
                        sendResponse({
                            status: "failed",
                            error: err instanceof Error ? err.message : "Error",
                        });
                    }
                    return;
                }

                if (message.type === "FETCH_DISCORD_USER") {
                    const user = await fetchDiscordUser();
                    sendResponse({ user });
                    return;
                }

                if (message.type === "LOGOUT_DISCORD") {
                    if (authState.isLoggingOut) return;

                    if (hasActiveSession()) {
                        try {
                            const rawState = getRawState();
                            await gateway.setActivity({
                                type: "STOPPED",
                                title: rawState.title ?? "",
                                episode: rawState.episode ?? "",
                                episodeName: rawState.episodeName,
                                coverUrl: rawState.coverUrl ?? "",
                                currentMs: rawState.currentMs,
                                durationMs: rawState.durationMs,
                                isPaused: rawState.isPaused,
                            });
                        } catch (err) {
                            logger.error("[setActivity/logout]", err);
                        }
                    }

                    if (activityTimeout) clearTimeout(activityTimeout);
                    clearAnimeState();
                    await currentAnimeState.setValue(null);

                    gateway.disconnect();

                    authState.isLoggingOut = true;
                    try {
                        await browser.storage.local.remove([
                            "discord_token",
                            "discord_refresh_token",
                            "discord_token_expires_at",
                        ]);
                        await clearCachedDiscordUser();
                    } finally {
                        authState.isLoggingOut = false;
                    }
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "SET_ACTIVITY_ENABLED") {
                    const enabled = !!message.enabled;
                    await activityEnabled.setValue(enabled);
                    if (!enabled) {
                        if (activityTimeout) clearTimeout(activityTimeout);
                        await clearPresence("activity_disabled");
                    } else {
                        if (hasActiveSession()) {
                            await publishPresence("activity_enabled");
                        }
                    }
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "SET_PRIVACY_ENABLED") {
                    const enabled = !!message.enabled;
                    await privacyEnabled.setValue(enabled);
                    await browser.storage.local.set({
                        privacy_enabled: enabled,
                    });

                    const activityEnabledValue =
                        await activityEnabled.getValue();
                    if (!activityEnabledValue) {
                        sendResponse({ success: true });
                        return;
                    }

                    if (hasActiveSession()) {
                        await publishPresence("setPrivacy/toggle");
                    }
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "SET_RESET_ACTIVITY_TIMEOUT") {
                    const value = Math.max(
                        1,
                        Math.floor(Number(message.value)),
                    );
                    settingsState.resetActivityTimeout = value;
                    await browser.storage.local.set({
                        reset_activity_timeout: value,
                    });
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "SET_CHECK_ACTIVITY_INTERVAL") {
                    const value = Math.max(
                        1,
                        Math.floor(Number(message.value)),
                    );
                    settingsState.checkActivityInterval = value;
                    await browser.storage.local.set({
                        check_activity_interval: value,
                    });
                    sendResponse({ success: true });
                    return;
                }

                if (message.type === "GET_STATUS") {
                    const storage = await browser.storage.local.get([
                        "discord_token",
                        "auth_error",
                    ]);
                    const activityEnabledValue =
                        await activityEnabled.getValue();
                    const privacyEnabledValue = await privacyEnabled.getValue();
                    sendResponse({
                        hasToken:
                            typeof storage.discord_token === "string" &&
                            !!storage.discord_token,
                        isGatewayReady: gateway.isConnected(),
                        activityEnabled: activityEnabledValue,
                        privacyEnabled: privacyEnabledValue,
                        authError: storage.auth_error || null,
                        currentAnime: hasActiveSession() ? getRawState() : null,
                        resetActivityTimeout:
                            settingsState.resetActivityTimeout,
                        checkActivityInterval:
                            settingsState.checkActivityInterval,
                    });
                    return;
                }

                if (message.type === "FETCH_ANILIST") {
                    const coverUrl = await fetchAnilistCover(message.anilistId);
                    sendResponse({ coverUrl });
                    return;
                }

                if (message.type === "FETCH_ANILIST_BY_TITLE") {
                    const coverUrl = await fetchAniListCoverByTitle(
                        message.title,
                    );
                    sendResponse({ coverUrl });
                    return;
                }

                if (message.type === "REINJECT_CONTENT_SCRIPTS") {
                    await reinjectContentScripts();
                    sendResponse({ success: true });
                    return;
                }
            };

            handleMessage().catch((err) => {
                logger.error("[messages] Failed to handle message:", err);
            });

            if (
                message.type === "LOGIN_DISCORD" ||
                message.type === "LOGOUT_DISCORD" ||
                message.type === "SET_ACTIVITY_ENABLED" ||
                message.type === "SET_PRIVACY_ENABLED" ||
                message.type === "SET_RESET_ACTIVITY_TIMEOUT" ||
                message.type === "SET_CHECK_ACTIVITY_INTERVAL" ||
                message.type === "GET_STATUS" ||
                message.type === "FETCH_ANILIST" ||
                message.type === "FETCH_ANILIST_BY_TITLE" ||
                message.type === "FETCH_DISCORD_USER" ||
                message.type === "REINJECT_CONTENT_SCRIPTS"
            ) {
                return true;
            }
        },
    );
}
```

### `src/entrypoints/background/listeners.ts`

```typescript
import { processLocalhostRedirect } from "@/domains/discord/auth";
import {
    clearAnimeState,
    getRawState,
    hasActiveSession,
} from "@/domains/playback";
import { MOBILE_REDIRECT_URI } from "@/shared/constants";
import { logger } from "@/shared/logger";
import { activityTimeout, clearPresence, resetActivityTimeout } from "./state";

const handledAuthUrls = new Set<string>();

export function setupTabListeners(): void {
    browser.tabs.onRemoved.addListener((tabId) => {
        const rawState = getRawState();
        if (hasActiveSession() && rawState.tabId === tabId) {
            logger.log("[listeners] Tracked tab closed, clearing presence");
            if (activityTimeout) clearTimeout(activityTimeout);
            clearAnimeState();
            clearPresence("tab_removed").catch((err) =>
                logger.error("[listeners] clearPresence failed:", err),
            );
        }
    });

    browser.tabs.onActivated.addListener(async (activeInfo) => {
        const rawState = getRawState();
        if (hasActiveSession() && rawState.tabId !== activeInfo.tabId) {
            logger.log(
                "[listeners] Switched away from tracked tab, starting timeout",
            );
            resetActivityTimeout();
        }
    });

    browser.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
        const currentUrl = changeInfo.url ?? tab.url;
        if (!currentUrl?.startsWith(MOBILE_REDIRECT_URI)) {
            return;
        }

        if (handledAuthUrls.has(currentUrl)) {
            return;
        }
        handledAuthUrls.add(currentUrl);

        try {
            logger.log("[listeners] Intercepted mobile redirect callback");
            const result = await processLocalhostRedirect(currentUrl);
            if (result.success) {
                logger.log(
                    "[listeners] Mobile auth succeeded, connecting gateway",
                );
                const { gateway } = await import("./state");
                await gateway.connect();
            } else if (result.error) {
                logger.error("[listeners] Mobile auth failed:", result.error);
                await browser.storage.local.set({ auth_error: result.error });
            }
        } finally {
            handledAuthUrls.delete(currentUrl);
            await browser.tabs.remove(tabId).catch(() => {});
        }
    });
}
```

### `src/entrypoints/background/state.ts`

```typescript
import { resolveCoverUrl } from "@/domains/anilist";
import { DiscordGateway } from "@/domains/discord";
import { onPresenceUpdate } from "@/domains/leaderboard";
import {
    clearAnimeState,
    commitBroadcast,
    evaluateDiscordUpdate,
    getRawState,
    hasActiveSession,
    updateAnimeMetadata,
    updateProgressStats,
} from "@/domains/playback";
import { strategyByKey } from "@/domains/scraper";
import {
    CHECK_ACTIVITY_INTERVAL,
    RESET_ACTIVITY_TIMEOUT,
} from "@/shared/constants";
import { logger } from "@/shared/logger";
import {
    MAX_EPISODE_LENGTH,
    MAX_EPISODE_NAME_LENGTH,
    MAX_TITLE_LENGTH,
    sanitizeCoverUrl,
    sanitizeString,
} from "@/shared/sanitize";
import {
    activityEnabled,
    currentAnimeState,
    disabledSites,
    isGatewayReady,
    privacyEnabled,
    showEpisodeTitle,
    showProgressBar,
    titleAsActivityName,
} from "@/shared/storage";
import type { AnimeState, RuntimeMessage } from "@/shared/types";

export const gateway = new DiscordGateway();

let publishPresenceQueue: Promise<void> = Promise.resolve();

export let activityTimeout: ReturnType<typeof setTimeout> | null = null;

/**
 * Initializes the Discord gateway with the ready state callback.
 * Resets isGatewayReady to false and wires up the onReadyChange callback.
 */
export async function initGateway(): Promise<void> {
    await isGatewayReady.setValue(false);
    gateway.setReadyChangeCallback((ready) => {
        void isGatewayReady.setValue(ready);
    });
}

export const authState = {
    isLoggingOut: false,
};

export const settingsState = {
    resetActivityTimeout: RESET_ACTIVITY_TIMEOUT,
    checkActivityInterval: CHECK_ACTIVITY_INTERVAL,
};

export const settingsReady = browser.storage.local
    .get([
        "activity_enabled",
        "privacy_enabled",
        "reset_activity_timeout",
        "check_activity_interval",
    ])
    .then((storage) => {
        if (typeof storage.activity_enabled === "boolean") {
        }
        if (typeof storage.privacy_enabled === "boolean") {
        }
        if (typeof storage.reset_activity_timeout === "number") {
            settingsState.resetActivityTimeout = storage.reset_activity_timeout;
        }
        if (typeof storage.check_activity_interval === "number") {
            settingsState.checkActivityInterval =
                storage.check_activity_interval;
        }
    });

export function setupCustomizationWatchers(): void {
    const _watchers = [
        activityEnabled.watch(() =>
            publishPresence("customization/activityEnabled"),
        ),
        showEpisodeTitle.watch(() =>
            publishPresence("customization/showEpisodeTitle"),
        ),
        showProgressBar.watch(() =>
            publishPresence("customization/showProgressBar"),
        ),
        titleAsActivityName.watch(() =>
            publishPresence("customization/titleAsActivityName"),
        ),
        privacyEnabled.watch(() =>
            publishPresence("customization/privacyEnabled"),
        ),
        disabledSites.watch(async (newDisabled) => {
            const disabledSet = new Set(newDisabled ?? []);
            if (hasActiveSession()) {
                const rawState = getRawState();
                if (rawState.siteKey && disabledSet.has(rawState.siteKey)) {
                    if (activityTimeout) clearTimeout(activityTimeout);
                    await clearPresence("site_disabled");
                }
            }
        }),
    ];
}

async function buildResolvedPayload(
    rawState: ReturnType<typeof getRawState>,
): Promise<AnimeState | null> {
    if (!rawState.title) return null;

    const [
        privacyEnabledValue,
        showEpisodeTitleValue,
        titleAsActivityNameValue,
        showProgressBarValue,
    ] = await Promise.all([
        privacyEnabled.getValue(),
        showEpisodeTitle.getValue(),
        titleAsActivityName.getValue(),
        showProgressBar.getValue(),
    ]);

    const privacy = privacyEnabledValue === true;
    const showEpisode = showEpisodeTitleValue !== false;
    const useTitleAsActivity = titleAsActivityNameValue !== false;
    const showProgress = showProgressBarValue !== false;

    if (privacy) {
        const resolved: AnimeState = {
            title: "Anime",
            episode: "Private Session",
            episodeName: undefined,
            coverUrl: "",
            isPaused: rawState.isPaused,
            currentMs: 0,
            durationMs: 0,
            activityName: "Anime",
            siteKey: undefined,
            siteName: undefined,
            pageUrl: undefined,
            updatedAt: undefined,
        };
        return resolved;
    }

    const resolvedCoverUrl = await resolveCoverUrl(
        rawState.coverUrl,
        rawState.title,
    );

    const sanitizedCoverUrl = sanitizeCoverUrl(resolvedCoverUrl);

    const sanitizedTitle = sanitizeString(
        rawState.title ?? "",
        MAX_TITLE_LENGTH,
    );

    const sanitizedEpisode = sanitizeString(
        rawState.episode ?? "",
        MAX_EPISODE_LENGTH,
    );

    const sanitizedEpisodeName =
        showEpisode && rawState.episodeName
            ? sanitizeString(rawState.episodeName, MAX_EPISODE_NAME_LENGTH)
            : undefined;

    const resolved: AnimeState = {
        title: sanitizedTitle,
        episode: sanitizedEpisode,
        episodeName: sanitizedEpisodeName,
        coverUrl: sanitizedCoverUrl ?? "",
        isPaused: rawState.isPaused,
        // Preserve timestamps even when paused so the popup progress bar
        // and elapsed-time ticking stay accurate on pause.
        currentMs: rawState.currentMs,
        durationMs: rawState.durationMs,
        showProgress,
        activityName:
            useTitleAsActivity && sanitizedTitle ? sanitizedTitle : "Anime",
        siteKey: rawState.siteKey ?? undefined,
        siteName: rawState.siteKey
            ? strategyByKey[rawState.siteKey]?.displayName
            : undefined,
        pageUrl: rawState.pageUrl ?? undefined,
        updatedAt: Date.now(),
    };

    return resolved;
}

export async function publishPresence(context: string): Promise<void> {
    // Serialize presence updates through a promise queue to prevent
    // out-of-order TIME_UPDATE/INFO_UPDATE from overwriting customization changes.
    const next = publishPresenceQueue.then(async () => {
        if (!hasActiveSession()) {
            await clearPresence("no_active_session");
            return;
        }

        const activityEnabledValue = await activityEnabled.getValue();
        if (!activityEnabledValue || !gateway.isConnected()) {
            await clearPresence("activity_disabled_or_disconnected");
            return;
        }

        const rawState = getRawState();
        const resolvedPayload = await buildResolvedPayload(rawState);
        if (!resolvedPayload) {
            await clearPresence("no_resolved_payload");
            return;
        }

        try {
            await gateway.setActivity({
                type: resolvedPayload.isPaused ? "PAUSED" : "WATCHING",
                ...resolvedPayload,
            });
        } catch (err) {
            logger.error(`[${context}]`, err);
        }

        await currentAnimeState.setValue(resolvedPayload);
    });

    publishPresenceQueue = next.catch(() => {});
    return next;
}

export async function clearPresence(context: string): Promise<void> {
    if (gateway.isConnected()) {
        try {
            await gateway.setActivity({
                type: "STOPPED",
                title: "",
                episode: "",
                coverUrl: "",
                currentMs: 0,
                durationMs: 0,
                isPaused: true,
            });
        } catch (err) {
            logger.error(`[${context}]`, err);
        }
    }
    clearAnimeState();
    await currentAnimeState.setValue(null);
}

export function resetActivityTimeout(): void {
    if (activityTimeout) clearTimeout(activityTimeout);
    activityTimeout = setTimeout(async () => {
        await clearPresence("timeout");
    }, settingsState.resetActivityTimeout * 1000);
}

export async function reinjectContentScripts(): Promise<void> {
    const { content_scripts: contentScripts = [] } =
        browser.runtime.getManifest();

    for (const cs of contentScripts) {
        if (!cs.js?.length || !cs.matches?.length) continue;

        const tabs = await browser.tabs.query({ url: cs.matches });

        // Filter tabs first to ensure index alignment with Promise.allSettled results
        const injectableTabs = tabs.filter(
            (tab): tab is typeof tab & { id: number } =>
                typeof tab.id === "number" && !tab.discarded,
        );

        // Use Promise.allSettled to continue even if individual injections fail
        const results = await Promise.allSettled(
            injectableTabs.map((tab) =>
                browser.scripting.executeScript({
                    target: {
                        tabId: tab.id,
                        allFrames: cs.all_frames ?? false,
                    },
                    files: cs.js as never,
                }),
            ),
        );

        for (const [index, result] of results.entries()) {
            const tab = injectableTabs[index];
            if (result.status === "rejected") {
                logger.warn(
                    "[reinject] Failed for tab:",
                    tab?.url,
                    result.reason,
                );
            }
        }
    }
}

export async function handleInfoUpdate(
    message: Extract<RuntimeMessage, { type: "INFO_UPDATE" }>,
    sender: { tab?: { id?: number; active?: boolean } },
): Promise<void> {
    if (sender.tab?.id === undefined) {
        logger.log("[handleInfoUpdate] Ignoring update from tab without id");
        return;
    }

    const activityEnabledValue = await activityEnabled.getValue();
    if (!activityEnabledValue) return;

    const { siteKey, metadata, pageUrl } = message;

    const disabledSitesValue = await disabledSites.getValue();
    const disabledSet = new Set(disabledSitesValue ?? []);
    if (disabledSet.has(siteKey)) {
        logger.log(
            `[handleInfoUpdate] Ignoring update from disabled site: ${siteKey}`,
        );
        return;
    }

    // Only reject inactive tab if there's already an active session from a different tab
    const rawState = getRawState();
    if (
        hasActiveSession() &&
        rawState.tabId !== sender.tab.id &&
        !sender.tab.active
    ) {
        logger.log(
            "[handleInfoUpdate] Ignoring update from inactive tab (active session exists on different tab)",
        );
        return;
    }

    updateAnimeMetadata({
        title: metadata.title ?? null,
        episode: metadata.episode ?? null,
        episodeName: metadata.episodeName ?? undefined,
        coverUrl: metadata.coverUrl ?? null,
        siteKey,
        tabId: sender.tab.id,
        pageUrl,
    });

    resetActivityTimeout();

    const { shouldUpdate, newEstimatedStart } =
        evaluateDiscordUpdate("INFO_UPDATE");
    if (!shouldUpdate) return;

    commitBroadcast(newEstimatedStart);
    await publishPresence("setActivity/info_update");
    void onPresenceUpdate();
}

export async function handleTimeUpdate(
    message: Extract<RuntimeMessage, { type: "TIME_UPDATE" }>,
    sender: { tab?: { id?: number; active?: boolean } },
): Promise<void> {
    if (sender.tab?.id === undefined) {
        logger.log("[handleTimeUpdate] Ignoring update from tab without id");
        return;
    }

    const activityEnabledValue = await activityEnabled.getValue();
    if (!activityEnabledValue) return;

    const { siteKey: _siteKey, progress } = message;

    const rawState = getRawState();
    if (rawState.tabId !== sender.tab.id) {
        logger.log("[handleTimeUpdate] Ignoring update from different tab");
        return;
    }

    const disabledSitesValue = await disabledSites.getValue();
    const disabledSet = new Set(disabledSitesValue ?? []);
    if (rawState.siteKey && disabledSet.has(rawState.siteKey)) {
        logger.log(
            `[handleTimeUpdate] Ignoring update from disabled site: ${rawState.siteKey}`,
        );
        return;
    }

    updateProgressStats({
        currentMs: progress.currentMs ?? 0,
        durationMs: progress.durationMs ?? 0,
        isPaused: progress.isPaused ?? false,
    });

    resetActivityTimeout();

    const { shouldUpdate, newEstimatedStart } =
        evaluateDiscordUpdate("TIME_UPDATE");
    if (!shouldUpdate) return;

    commitBroadcast(newEstimatedStart);
    await publishPresence("setActivity/time_update");
    void onPresenceUpdate();
}

export async function handleStopped(
    _message: Extract<RuntimeMessage, { type: "STOPPED" }>,
    sender: { tab?: { id?: number; active?: boolean } },
): Promise<void> {
    if (sender.tab?.id === undefined) {
        logger.log("[handleStopped] Ignoring STOPPED from tab without id");
        return;
    }

    const rawState = getRawState();
    if (rawState.tabId !== sender.tab.id) {
        logger.log("[handleStopped] Ignoring STOPPED from different tab");
        return;
    }

    await clearPresence("stopped");
}
```

### `src/entrypoints/background/index.ts`

```typescript
import { refreshDiscordUserOnStartup } from "@/domains/discord";
import { initHeartbeat } from "@/domains/leaderboard";
import { initTelemetry } from "@/domains/telemetry";
import { logger } from "@/shared/logger";
import { installId } from "@/shared/storage";
import {
    ensureContentScriptsInjected,
    initLastSeenVersion,
    setupLifecycleListeners,
} from "./lifecycle";
import { setupTabListeners } from "./listeners";
import { setupMessageListener } from "./messages";
import { gateway, initGateway, setupCustomizationWatchers } from "./state";

export default defineBackground(() => {
    // Set logger entrypoint
    logger.setEntrypoint("background");

    self.addEventListener("error", (event) => {
        logger.error(
            "[background] Uncaught error:",
            event.error ?? new Error(event.message ?? "Unknown error"),
        );
    });

    self.addEventListener("unhandledrejection", (event) => {
        logger.error(
            "[background] Unhandled rejection:",
            event.reason ?? new Error("Unknown rejection"),
        );
    });

    // Set up lifecycle listeners (welcome/changelog on install/update)
    setupLifecycleListeners();

    // Set up tab listeners (tab removal/activation for presence management)
    setupTabListeners();

    // Set up message listener (content script messages, popup commands)
    setupMessageListener();

    // Set up customization watchers for instant presence updates
    setupCustomizationWatchers();

    // Initialize Discord Gateway (sets up ready state callback and resets isGatewayReady)
    void initGateway().then(() => {
        // Connect to Discord Gateway
        gateway.connect();
    });

    // Initialize last seen version for update detection (async, non-blocking)
    initLastSeenVersion().catch((err) =>
        logger.error("[background] initLastSeenVersion failed:", err),
    );

    // Refresh Discord user on startup (async, non-blocking)
    refreshDiscordUserOnStartup().catch((error) => {
        logger.error("Background startup: Discord user refresh failed", error);
    });

    // Initialize leaderboard heartbeat (async, non-blocking)
    initHeartbeat().catch((error) => {
        logger.error("[background] initHeartbeat failed:", error);
    });

    // Initialize telemetry (async, non-blocking) - ensure installId exists first
    (async () => {
        // Ensure installId is generated for telemetry
        const currentId = await installId.getValue();
        if (!currentId) {
            await installId.setValue(crypto.randomUUID());
        }
        await initTelemetry();
    })().catch((error) => {
        logger.error("[background] initTelemetry failed:", error);
    });

    // Ensure content scripts are injected on background startup (handles chrome://extensions reload, Off→On, browser restart)
    // Force reinjection so toggling Off → On (where storage.session retains runtime.id) still reinjects into open tabs
    void ensureContentScriptsInjected(true);

    // Also handle browser startup (onStartup fires when browser starts with extension enabled)
    browser.runtime.onStartup.addListener(() => {
        void ensureContentScriptsInjected(false);
    });
});
```

### `src/entrypoints/background/lifecycle.ts`

```typescript
import { fireInstallTelemetry, fireUpdateTelemetry } from "@/domains/telemetry";
import { logger } from "@/shared/logger";
import { contentScriptsInjected } from "@/shared/storage";
import { reinjectContentScripts } from "./state";

let lastSeenVersion: string | null = null;
let ensureContentScriptsPromise: Promise<void> | null = null;

export async function initLastSeenVersion(): Promise<void> {
    const storage = await browser.storage.local.get("last_seen_version");
    const version = storage.last_seen_version;
    lastSeenVersion = typeof version === "string" ? version : null;
}

/**
 * Ensures content scripts are injected into all matching tabs.
 * Uses a module-level promise lock to deduplicate concurrent calls.
 * Uses session: storage marker to avoid redundant reinjections within the same browser session.
 *
 * @param force - If true, bypasses the session marker and forces reinjection
 */
export async function ensureContentScriptsInjected(
    force = false,
): Promise<void> {
    // Deduplicate concurrent calls using module promise lock
    if (ensureContentScriptsPromise) {
        await ensureContentScriptsPromise;
        // After waiting, check if we still need to run (another call might have done it)
        if (!force) {
            try {
                const marker = await contentScriptsInjected.getValue();
                if (marker === browser.runtime.id) {
                    return;
                }
            } catch {
                // Storage error: ignore and proceed with injection
            }
        }
    }

    // Check session marker (unless forced)
    if (!force) {
        try {
            const marker = await contentScriptsInjected.getValue();
            if (marker === browser.runtime.id) {
                return;
            }
        } catch {
            // Storage error: ignore and proceed with injection
        }
    }

    // Create the promise that will do the work
    ensureContentScriptsPromise = (async () => {
        try {
            logger.log(
                `[Lifecycle] ${force ? "Force" : "Ensure"} injecting content scripts`,
            );
            await reinjectContentScripts();
            // Mark as done for this runtime ID
            try {
                await contentScriptsInjected.setValue(browser.runtime.id);
            } catch {
                // Storage error: ignore, injection succeeded
            }
        } catch (err) {
            logger.error(
                "[Lifecycle] ensureContentScriptsInjected failed:",
                err,
            );
            throw err;
        } finally {
            // Clear the in-flight lock so a transient failure never leaves a stuck rejected promise
            ensureContentScriptsPromise = null;
        }
    })();

    await ensureContentScriptsPromise;
}

export function setupLifecycleListeners(): void {
    browser.runtime.onInstalled.addListener(async (details) => {
        const currentVersion = browser.runtime.getManifest().version;

        // Always reinject content scripts on install or update
        await ensureContentScriptsInjected(true);

        if (details.reason === "install") {
            logger.log("[Lifecycle] Extension installed, opening welcome page");
            await browser.tabs.create({
                url: browser.runtime.getURL("/welcome.html") as string,
            });
            await browser.storage.local.set({
                last_seen_version: currentVersion,
            });
            lastSeenVersion = currentVersion;

            // Fire install telemetry
            await fireInstallTelemetry().catch((err: unknown) =>
                logger.error("[Lifecycle] fireInstallTelemetry failed:", err),
            );
        } else if (details.reason === "update") {
            // Fallback to reading from storage.local if initLastSeenVersion hasn't completed yet
            let previousVersion = lastSeenVersion ?? details.previousVersion;
            if (previousVersion === null) {
                const storage =
                    await browser.storage.local.get("last_seen_version");
                const version = storage.last_seen_version;
                previousVersion =
                    typeof version === "string"
                        ? version
                        : details.previousVersion;
            }
            if (previousVersion !== currentVersion) {
                logger.log(
                    `[Lifecycle] Extension updated from ${previousVersion} to ${currentVersion}, opening changelog`,
                );
                await browser.tabs.create({
                    url: browser.runtime.getURL("/changelog.html") as string,
                });
                await browser.storage.local.set({
                    last_seen_version: currentVersion,
                });
                lastSeenVersion = currentVersion;

                // Fire update telemetry
                await fireUpdateTelemetry().catch((err: unknown) =>
                    logger.error(
                        "[Lifecycle] fireUpdateTelemetry failed:",
                        err,
                    ),
                );
            }
        }
    });
}
```

### `src/entrypoints/content.ts`

```typescript
import type { ContentScriptContext } from "wxt/utils/content-script-context";
import { getContentScriptMatches, strategyByKey } from "@/domains/scraper";
import { logger } from "@/shared/logger";
import {
    MAX_EPISODE_LENGTH,
    MAX_EPISODE_NAME_LENGTH,
    MAX_TITLE_LENGTH,
    sanitizeCoverUrl,
    sanitizeString,
} from "@/shared/sanitize";
import { checkActivityInterval, disabledSites } from "@/shared/storage";
import type { AnimeMetadata, ProgressStats } from "@/shared/types";

const isMatch = (host: string, d: string) => host === d;
const isSubdomainMatch = (host: string, d: string) =>
    host === d || host.endsWith(`.${d}`);

const KAA_EPISODE_PATH_REGEX = /\/ep-(\d+(?:\.\d+)?)/;

const GRACE_PERIOD_MS = 30_000;
const pageLoadTime = Date.now();

let currentCheckInterval = 5;
let currentDisabledSites = new Set<string>();

let intervalId: number | null = null;
let wasTracking = false;

// Context reference for invalidation checks
let scriptCtx: ContentScriptContext | null = null;

// Active instance handover: keyed by Symbol to allow cleanup of previous instance
const CLEANUP_KEY = Symbol.for("anikehai.content.cleanup");

// Extension origin for filtering host-page errors
const EXTENSION_ORIGIN =
    typeof browser !== "undefined" ? browser.runtime.getURL("") : "";

function _isExtensionFrame(filename?: string, stack?: string): boolean {
    const filenameMatch = Boolean(filename?.startsWith(EXTENSION_ORIGIN));
    const stackMatch = Boolean(stack?.includes(EXTENSION_ORIGIN));
    return filenameMatch || stackMatch;
}

function isContextValid(): boolean {
    return Boolean(
        scriptCtx &&
            !scriptCtx.isInvalid &&
            typeof browser !== "undefined" &&
            browser.runtime?.id,
    );
}

function isContextInvalidatedError(err: unknown): boolean {
    if (!err) return false;
    const message = err instanceof Error ? err.message : String(err);
    return message.includes("Extension context invalidated");
}

function resolveSiteKey(host: string): string | null {
    for (const [key, strategy] of Object.entries(strategyByKey)) {
        if (strategy.domains.some((domain) => isMatch(host, domain))) {
            return key;
        }
    }
    for (const [key, strategy] of Object.entries(strategyByKey)) {
        if (strategy.iframe_src?.some((src) => isSubdomainMatch(host, src))) {
            return key;
        }
    }
    return null;
}

function sendInfoUpdate(
    siteKey: string,
    metadata: AnimeMetadata,
    pageUrl: string,
): void {
    if (!isContextValid()) return;
    try {
        browser.runtime
            .sendMessage({
                type: "INFO_UPDATE",
                siteKey,
                metadata,
                pageUrl,
            })
            .catch((err) => {
                if (!isContextInvalidatedError(err)) {
                    logger.warn("sendInfoUpdate failed:", err);
                }
            });
    } catch (err) {
        if (!isContextInvalidatedError(err)) {
            logger.warn("sendInfoUpdate failed:", err);
        }
    }
}

function sendTimeUpdate(siteKey: string, progress: ProgressStats): void {
    if (!isContextValid()) return;
    try {
        browser.runtime
            .sendMessage({
                type: "TIME_UPDATE",
                siteKey,
                progress,
            })
            .catch((err) => {
                if (!isContextInvalidatedError(err)) {
                    logger.warn("sendTimeUpdate failed:", err);
                }
            });
    } catch (err) {
        if (!isContextInvalidatedError(err)) {
            logger.warn("sendTimeUpdate failed:", err);
        }
    }
}

function sendStopped(siteKey: string): void {
    if (!isContextValid()) return;
    try {
        browser.runtime
            .sendMessage({
                type: "STOPPED",
                siteKey,
            })
            .catch((err) => {
                if (!isContextInvalidatedError(err)) {
                    logger.warn("sendStopped failed:", err);
                }
            });
    } catch (err) {
        if (!isContextInvalidatedError(err)) {
            logger.warn("sendStopped failed:", err);
        }
    }
}

async function scrapeAndSend(): Promise<void> {
    if (!isContextValid()) return;

    try {
        const host = window.location.hostname;

        const siteKey = resolveSiteKey(host);
        if (!siteKey) return;

        const strategy = strategyByKey[siteKey];
        if (!strategy) return;

        const isIframe = window !== window.top;
        const isMainFrame: boolean = !isIframe;
        const isVideoFrame: boolean = isIframe;
        const isDirectVideoMainFrame: boolean =
            isMainFrame && strategy.iframe_src.length === 0;

        if (!isMainFrame && !isVideoFrame && !isDirectVideoMainFrame) {
            return;
        }

        const siteDisabled = currentDisabledSites.has(siteKey);

        if (siteDisabled) {
            if (isMainFrame && wasTracking) {
                logger.log(
                    `[content] Site disabled, sending STOPPED: ${siteKey}`,
                );
                sendStopped(siteKey);
                wasTracking = false;
            }
            return;
        }

        const isKaaLtEpisodePage =
            isMainFrame &&
            host === "kaa.lt" &&
            KAA_EPISODE_PATH_REGEX.test(window.location.pathname) &&
            !!(
                document.querySelector(".v-card__title") ||
                document.querySelector(".v-image__image") ||
                document.querySelector(".episode-list-item")
            );

        const now = Date.now();
        const inGracePeriod: boolean =
            isKaaLtEpisodePage && now - pageLoadTime < GRACE_PERIOD_MS;

        if (isMainFrame) {
            const meta = strategy.getAnimeMetadata();
            const metadata: AnimeMetadata = {
                title: sanitizeString(meta.title, MAX_TITLE_LENGTH),
                episode: sanitizeString(meta.episode, MAX_EPISODE_LENGTH),
                episodeName: sanitizeString(
                    meta.episodeName,
                    MAX_EPISODE_NAME_LENGTH,
                ),
                coverUrl: sanitizeCoverUrl(meta.coverUrl),
            };

            const hasValidMetadata = metadata.title && metadata.episode;

            if (!hasValidMetadata) {
                if (inGracePeriod) {
                    logger.log("[kaa] Grace period: skipping STOPPED");
                    return;
                }
                sendStopped(siteKey);
                wasTracking = false;
                return;
            }

            sendInfoUpdate(siteKey, metadata, window.location.href);
            wasTracking = true;
        }

        if (isVideoFrame || isDirectVideoMainFrame) {
            const stats = strategy.getProgressStats();
            const progress: ProgressStats = {
                currentMs: stats.currentMs ?? 0,
                durationMs: stats.durationMs ?? 0,
                isPaused: stats.isPaused ?? true,
            };

            const hasValidProgress =
                (progress.durationMs ?? 0) > 0 ||
                (progress.currentMs ?? 0) > 0 ||
                !progress.isPaused;
            if (hasValidProgress) {
                sendTimeUpdate(siteKey, progress);
            }
        }
    } catch (err) {
        if (!isContextInvalidatedError(err)) {
            logger.error("scrapeAndSend failed:", err);
        }
        // Stop interval on context invalidation to prevent further errors
        if (isContextInvalidatedError(err) || !isContextValid()) {
            if (intervalId) clearInterval(intervalId);
            intervalId = null;
        }
    }
}

function startInterval(): void {
    if (!isContextValid() || !scriptCtx) return;
    if (intervalId) clearInterval(intervalId);
    intervalId = scriptCtx.setInterval(() => {
        void scrapeAndSend();
    }, currentCheckInterval * 1000);
}

async function refreshSettings(): Promise<void> {
    if (!isContextValid()) return;

    try {
        currentCheckInterval = (await checkActivityInterval.getValue()) ?? 5;
        currentDisabledSites = new Set((await disabledSites.getValue()) ?? []);
        startInterval();
    } catch (err) {
        if (!isContextInvalidatedError(err) && isContextValid()) {
            logger.warn("refreshSettings failed:", err);
        }
        // Stop interval on context invalidation
        if (isContextInvalidatedError(err) || !isContextValid()) {
            if (intervalId) clearInterval(intervalId);
            intervalId = null;
        }
    }
}

async function handleLocationChange(): Promise<void> {
    if (!isContextValid()) return;

    try {
        await refreshSettings();
        await scrapeAndSend();
    } catch (err) {
        if (!isContextInvalidatedError(err)) {
            logger.error("handleLocationChange failed:", err);
        }
        if (isContextInvalidatedError(err) || !isContextValid()) {
            if (intervalId) clearInterval(intervalId);
            intervalId = null;
        }
    }
}

export default defineContentScript({
    matches: getContentScriptMatches(),
    allFrames: true,

    async main(ctx) {
        // Active instance handover: tear down previous instance if any
        const windowRecord = window as unknown as Record<symbol, unknown>;
        const previousCleanup = windowRecord[CLEANUP_KEY];
        if (typeof previousCleanup === "function") {
            try {
                previousCleanup();
            } catch {
                // Ignore cleanup errors from previous instance
            }
        }

        scriptCtx = ctx;

        // Cleanup helper to tear down this instance
        const cleanup = (): void => {
            if (intervalId) clearInterval(intervalId);
            intervalId = null;
            try {
                // Unwatch may throw if context is already invalidated
                unwatchInterval();
            } catch {
                // Ignore
            }
            try {
                unwatchDisabled();
            } catch {
                // Ignore
            }
            scriptCtx = null;
            // Only delete if we're still the registered cleanup
            if (windowRecord[CLEANUP_KEY] === cleanup) {
                delete windowRecord[CLEANUP_KEY];
            }
        };

        // Register this instance's cleanup
        windowRecord[CLEANUP_KEY] = cleanup;

        ctx.addEventListener(window, "wxt:locationchange", () => {
            void handleLocationChange();
        });

        let unwatchInterval = (): void => {};
        let unwatchDisabled = (): void => {};

        try {
            await refreshSettings();
            await scrapeAndSend();
        } catch (err) {
            if (!isContextInvalidatedError(err)) {
                logger.error("[content] Initialization failed:", err);
            }
            // Stop interval on context invalidation
            if (isContextInvalidatedError(err) || !isContextValid()) {
                if (intervalId) clearInterval(intervalId);
                intervalId = null;
            }
            cleanup();
            return;
        }

        unwatchInterval = checkActivityInterval.watch((newInterval) => {
            if (!isContextValid()) return;
            currentCheckInterval = newInterval ?? 5;
            startInterval();
        });

        unwatchDisabled = disabledSites.watch((newDisabled) => {
            if (!isContextValid()) return;
            currentDisabledSites = new Set(newDisabled ?? []);
            void handleLocationChange();
        });

        ctx.onInvalidated(() => {
            cleanup();
        });
    },
});
```

### `src/entrypoints/welcome/index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Welcome to AniKehai</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="./main.tsx"></script>
  </body>
</html>
```

### `src/entrypoints/welcome/main.tsx`

```typescript
import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "@/shared/ui/global.css";
import { logger } from "@/shared/logger";
import { ExtensionErrorBoundary } from "@/shared/ui/components/ExtensionErrorBoundary";

const rootElement = document.getElementById("root");

if (!rootElement) {
    throw new Error("Failed to mount welcome root element.");
}

// Set logger entrypoint
logger.setEntrypoint("welcome");

ReactDOM.createRoot(rootElement).render(
    <StrictMode>
        <ExtensionErrorBoundary entrypoint="welcome">
            <App />
        </ExtensionErrorBoundary>
    </StrictMode>,
);

```

### `src/entrypoints/welcome/App.tsx`

```typescript
import {
    Check,
    ExternalLink,
    Link as LinkIcon,
    MessagesSquare,
    User,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { fetchLeaderboard } from "@/domains/leaderboard";
import { strategies } from "@/domains/scraper";
import type { LeaderboardEntry } from "@/shared/api";
import { DISCORD_SERVER_URL } from "@/shared/constants";
import { leaderboard as leaderboardStorage } from "@/shared/storage";
import { PageShell } from "@/shared/ui/components/PageShell";
import { Panel } from "@/shared/ui/components/Panel";
import { Pill } from "@/shared/ui/components/Pill";
import { SectionHeader } from "@/shared/ui/components/SectionHeader";
import { useDiscordUser } from "@/shared/ui/hooks/useDiscordUser";
import { useExtensionStatus } from "@/shared/ui/hooks/useExtensionStatus";

const SUPPORTED_SITES = strategies.map((site) => {
    const domain = (site.domains[0] ?? "").replace(/^www\./, "");
    return {
        name: site.displayName ?? domain,
        domain,
        href: `https://${domain}`,
    };
});

const LEADERBOARD_SIZE = 10;

function useWeeklyLeaderboard() {
    const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let alive = true;

        // Show cached data immediately, then refresh.
        leaderboardStorage
            .getValue()
            .then((cached) => {
                if (alive && cached?.period === "weekly" && cached.entries) {
                    setEntries(cached.entries.slice(0, LEADERBOARD_SIZE));
                    setLoading(false);
                }
            })
            .catch(() => {});

        fetchLeaderboard({ period: "weekly", limit: LEADERBOARD_SIZE })
            .then((res) => {
                if (!alive) return;
                if (res) setEntries(res.entries.slice(0, LEADERBOARD_SIZE));
                setLoading(false);
            })
            .catch(() => alive && setLoading(false));

        return () => {
            alive = false;
        };
    }, []);

    return { entries, loading };
}

function getInitials(entry: LeaderboardEntry): string {
    const source = (entry.globalName || entry.username).trim();
    const parts = source.split(/\s+/).filter(Boolean);
    const first = parts[0];
    const second = parts[1];
    const letters =
        first && second ? `${first[0]}${second[0]}` : source.slice(0, 2);
    return letters.toUpperCase();
}

function AccountSetup() {
    const status = useExtensionStatus();
    const { avatarUrl, displayName } = useDiscordUser();
    const connected = status.isAuthenticated;

    return (
        <Panel padding="lg" className="flex w-full flex-col items-center gap-4">
            <div className="flex flex-col items-center gap-1 text-center">
                <p className="font-sans text-[11px] font-semibold uppercase leading-3.5 tracking-[0.4px] text-primary">
                    Account Setup
                </p>
                <h1 className="font-display text-[28px] font-bold leading-8.5 tracking-[-0.7px] text-on-surface">
                    Connect your Discord
                </h1>
                <p className="max-w-md font-sans text-[13px] leading-4.5 text-on-surface-variant">
                    Link your Discord account to broadcast your anime activity
                    and appear on the community leaderboard.
                </p>
            </div>

            {/* Connector visual */}
            <div className="flex items-center justify-center gap-4 py-2">
                <div className="relative size-16">
                    <div
                        aria-hidden="true"
                        className="absolute inset-1 rounded-full bg-primary/20 blur-lg"
                    />
                    <img
                        src="/icon/96.png"
                        alt="AniKehai"
                        className="relative size-full rounded-2xl object-cover"
                    />
                </div>

                <div className="flex items-center gap-2" aria-hidden="true">
                    <div className="h-0.5 w-12 rounded-full bg-outline-variant" />
                    <div className="flex size-10 items-center justify-center rounded-full border border-outline-variant bg-surface-high">
                        <LinkIcon
                            size={15}
                            className="text-on-surface-variant"
                        />
                    </div>
                    <div className="h-0.5 w-12 rounded-full bg-outline-variant" />
                </div>

                {connected && avatarUrl ? (
                    <img
                        src={avatarUrl}
                        alt={displayName}
                        className="size-16 rounded-full border border-outline-variant object-cover"
                    />
                ) : (
                    <div className="flex size-16 items-center justify-center rounded-full border border-dashed border-outline bg-surface-high">
                        <User
                            size={28}
                            className="text-on-surface-variant"
                            aria-hidden="true"
                        />
                    </div>
                )}
            </div>

            {connected ? (
                <div className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-high px-6 py-2.5">
                    <Check
                        size={15}
                        className="text-success"
                        aria-hidden="true"
                    />
                    <span className="font-sans text-[13px] font-semibold leading-4.5 text-on-surface">
                        Connected as {displayName}
                    </span>
                </div>
            ) : (
                <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => void status.login()}
                    disabled={status.isAuthLoading}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-discord px-6 py-2.5 text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <LinkIcon size={15} aria-hidden="true" />
                    <span className="font-sans text-[13px] font-semibold leading-4.5">
                        {status.isAuthLoading
                            ? "Connecting…"
                            : "Connect with Discord"}
                    </span>
                </motion.button>
            )}

            {status.error && !connected && (
                <p
                    role="alert"
                    className="font-sans text-[12px] leading-4 text-error"
                >
                    {status.error}
                </p>
            )}
        </Panel>
    );
}

function LeaderboardRow({
    entry,
    first,
}: {
    entry: LeaderboardEntry;
    first: boolean;
}) {
    const top3 = entry.rank <= 3;
    const minutes = Math.floor(entry.watchSeconds / 60);
    const avatar = entry.avatarHash
        ? `https://cdn.discordapp.com/avatars/${entry.discordId}/${entry.avatarHash}.png?size=64`
        : null;

    return (
        <li
            className={`flex items-center justify-between gap-3 px-4 py-3 ${
                first ? "" : "border-t border-outline-variant"
            }`}
        >
            <div className="flex min-w-0 items-center gap-3">
                <span
                    className={`w-7 shrink-0 font-sans font-semibold ${
                        top3
                            ? "text-[13px] leading-4.5 text-primary"
                            : "text-[11px] leading-3.5 tracking-[0.4px] text-on-surface-variant"
                    }`}
                >
                    #{entry.rank}
                </span>

                <div
                    className={`flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full ${
                        entry.rank === 1
                            ? "border border-primary/60 p-px"
                            : "border border-outline-variant bg-surface-high"
                    }`}
                >
                    {avatar ? (
                        <img
                            src={avatar}
                            alt=""
                            className="size-full rounded-full object-cover"
                        />
                    ) : (
                        <span className="font-sans text-[11px] font-medium leading-3.5 text-on-surface-variant">
                            {getInitials(entry)}
                        </span>
                    )}
                </div>

                <div className="flex min-w-0 flex-col">
                    <span className="truncate font-sans text-[13px] font-semibold leading-4.5 text-on-surface">
                        {entry.globalName || entry.username}
                    </span>
                    <span className="truncate font-sans text-[12px] leading-4 text-on-surface-variant">
                        @{entry.username}
                    </span>
                </div>
            </div>

            <div className="flex shrink-0 items-baseline gap-1">
                <span
                    className={`font-display text-[18px] font-bold leading-6 tracking-[-0.2px] ${
                        top3 ? "text-primary" : "text-on-surface"
                    }`}
                >
                    {minutes.toLocaleString("en-US")}
                </span>
                <span className="font-sans text-[12px] leading-4 text-on-surface-variant">
                    min
                </span>
            </div>
        </li>
    );
}

function Leaderboard() {
    const { entries, loading } = useWeeklyLeaderboard();
    const sorted = [...entries].sort((a, b) => a.rank - b.rank);

    return (
        <section className="flex w-full flex-col gap-3">
            <SectionHeader
                eyebrow="Community"
                title="Top Watchers"
                badge={<Pill>This Week · Minutes</Pill>}
            />
            <div className="w-full overflow-hidden rounded-2xl border border-outline-variant bg-surface-container">
                {sorted.length > 0 ? (
                    <ol>
                        {sorted.map((entry, i) => (
                            <LeaderboardRow
                                key={entry.discordId}
                                entry={entry}
                                first={i === 0}
                            />
                        ))}
                    </ol>
                ) : (
                    <p className="px-4 py-8 text-center font-sans text-[13px] leading-4.5 text-on-surface-variant">
                        {loading
                            ? "Loading leaderboard…"
                            : "No leaderboard data yet. Check back soon."}
                    </p>
                )}
            </div>
        </section>
    );
}

function JoinDiscord() {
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

function SupportedSites() {
    return (
        <section className="flex w-full flex-col gap-3">
            <SectionHeader
                eyebrow="Compatibility"
                title="Supported Sites"
                badge={<Pill>{SUPPORTED_SITES.length} sites</Pill>}
            />
            <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                {SUPPORTED_SITES.map((site) => (
                    <a
                        key={site.domain}
                        href={site.href}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-13 items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container px-3 py-2 transition-colors hover:border-primary/40"
                    >
                        <div className="flex min-w-0 flex-col">
                            <span className="truncate font-sans text-[13px] font-semibold leading-4.5 text-on-surface">
                                {site.name}
                            </span>
                            <span className="truncate font-sans text-[12px] leading-4 text-primary">
                                {site.domain}
                            </span>
                        </div>
                        <ExternalLink
                            size={13}
                            className="shrink-0 text-on-surface-variant"
                            aria-hidden="true"
                        />
                    </a>
                ))}
            </div>
        </section>
    );
}

export default function App() {
    return (
        <PageShell active="welcome">
            <AccountSetup />
            <Leaderboard />
            <JoinDiscord />
            <SupportedSites />
        </PageShell>
    );
}

```

### `src/entrypoints/changelog/index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AniKehai — What's New</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="./main.tsx"></script>
  </body>
</html>
```

### `src/entrypoints/changelog/main.tsx`

```typescript
import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "@/shared/ui/global.css";
import { logger } from "@/shared/logger";
import { ExtensionErrorBoundary } from "@/shared/ui/components/ExtensionErrorBoundary";

const rootElement = document.getElementById("root");

if (!rootElement) {
    throw new Error("Failed to mount changelog root element.");
}

// Set logger entrypoint
logger.setEntrypoint("changelog");

ReactDOM.createRoot(rootElement).render(
    <StrictMode>
        <ExtensionErrorBoundary entrypoint="changelog">
            <App />
        </ExtensionErrorBoundary>
    </StrictMode>,
);

```

### `src/entrypoints/changelog/App.tsx`

```typescript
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

```

### `src/shared/constants.ts`

```typescript
export const DISCORD_SERVER_URL = "https://discord.gg/w9Q7YUrzpn";

export const APPLICATION_ID = "1526911509878538340";

export const RESET_ACTIVITY_TIMEOUT = 10;
export const CHECK_ACTIVITY_INTERVAL = 5;

export const MOBILE_REDIRECT_URI = "https://anikehai.vercel.app/auth";
```

### `src/shared/ui/components/decor/InkDivider.tsx`

```typescript
interface InkDividerProps {
    className?: string;
}

export function InkDivider({ className = "" }: InkDividerProps) {
    return (
        <svg
            viewBox="0 0 320 8"
            preserveAspectRatio="none"
            aria-hidden="true"
            className={`h-2 w-full text-outline-variant ${className}`}
        >
            <path
                d="M2 4 C 40 1, 80 7, 130 3 S 220 1, 260 5 S 300 2, 318 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
        </svg>
    );
}

```

### `src/shared/ui/components/Panel.tsx`

```typescript
import type { ReactNode } from "react";

type PanelVariant = "default" | "low" | "high";
type PanelPadding = "none" | "sm" | "md" | "lg";

interface PanelProps {
    children: ReactNode;
    variant?: PanelVariant;
    padding?: PanelPadding;
    className?: string;
}

const variantClasses: Record<PanelVariant, string> = {
    default: "border-outline-variant bg-surface-container",
    low: "border-outline-variant bg-surface-low",
    high: "border-outline-variant bg-surface-high",
};

const paddingClasses: Record<PanelPadding, string> = {
    none: "",
    sm: "p-3",
    md: "p-4",
    lg: "p-6",
};

export function Panel({
    children,
    variant = "default",
    padding = "md",
    className = "",
}: PanelProps) {
    return (
        <div
            className={`rounded-2xl border ${variantClasses[variant]} ${paddingClasses[padding]} ${className}`}
        >
            {children}
        </div>
    );
}

```

### `src/shared/ui/components/ExtensionErrorBoundary.tsx`

```typescript
import { Component, type ErrorInfo, type ReactNode } from "react";
import { logger } from "@/shared/logger";

type EntrypointName = "popup" | "welcome" | "changelog";

interface Props {
    children: ReactNode;
    entrypoint: EntrypointName;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ExtensionErrorBoundary extends Component<Props, State> {
    override state: State = {
        hasError: false,
        error: null,
    };

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    override componentDidCatch(error: Error, _info: ErrorInfo): void {
        logger.error(
            `[${this.props.entrypoint}] ExtensionErrorBoundary caught error:`,
            error,
        );
    }

    handleReload = (): void => {
        // In a popup/welcome/changelog context, we can't easily reload the React tree
        // The user can close and reopen the popup/page
        this.setState({ hasError: false, error: null });
    };

    override render(): ReactNode {
        if (this.state.hasError) {
            return (
                <div className="flex h-full min-h-60 flex-col items-center justify-center gap-4 p-5 bg-surface text-on-surface">
                    <div className="flex flex-col items-center gap-2 text-center">
                        <div className="text-[13px] font-medium">
                            Something went wrong
                        </div>
                        <div className="text-[11px] text-on-surface-variant max-w-55">
                            The {this.props.entrypoint} encountered an
                            unexpected error. Please try reopening it.
                        </div>
                        {this.state.error && (
                            <details className="mt-2 text-[10px] text-on-surface-variant/70 text-left max-w-55">
                                <summary className="cursor-pointer select-none">
                                    Error details
                                </summary>
                                <pre className="mt-1 overflow-auto rounded bg-surface-low p-2 whitespace-pre-wrap">
                                    {this.state.error.name}:{" "}
                                    {this.state.error.message}
                                </pre>
                            </details>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={this.handleReload}
                        className="rounded-xl border border-outline-variant bg-surface-container px-3.5 py-2 text-[12.5px] font-medium text-on-surface transition-colors hover:border-primary/40"
                    >
                        Reload View
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

```

### `src/shared/ui/components/BrandLogo.tsx`

```typescript
import { motion } from "motion/react";
import { browser } from "wxt/browser";

interface BrandLogoProps {
    size?: "sm" | "md" | "lg";
    showVersion?: boolean;
    className?: string;
}

const logoSizeClasses = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-12 w-12",
};

const textSizeClasses = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-xl",
};

export function BrandLogo({
    size = "md",
    showVersion = false,
    className = "",
}: BrandLogoProps) {
    const version = browser.runtime.getManifest().version;

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={logoSizeClasses[size]}
            >
                <img
                    src="/icon/96.png"
                    alt="AniKehai"
                    className="rounded-xl object-cover"
                />
            </motion.div>
            <span
                className={`font-display font-bold text-on-surface ${textSizeClasses[size]}`}
            >
                AniKehai
            </span>
            {showVersion && (
                <span className="text-[10px] font-mono text-on-surface-variant">
                    v{version}
                </span>
            )}
        </div>
    );
}

```

### `src/shared/ui/components/StatusBadge.tsx`

```typescript
import { motion } from "motion/react";

export type ConnectionState = "live" | "connecting" | "offline";

interface StatusBadgeProps {
    state: ConnectionState;
}

const stateConfig: Record<ConnectionState, { color: string; label: string }> = {
    live: { color: "bg-success", label: "Connected" },
    connecting: { color: "bg-primary", label: "Connecting" },
    offline: { color: "bg-outline", label: "Disconnected" },
};

export function StatusBadge({ state }: StatusBadgeProps) {
    const config = stateConfig[state];

    return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container px-2.5 py-1 text-[11px] font-medium text-on-surface-variant">
            <motion.span
                className={`relative inline-flex h-1.5 w-1.5 rounded-full ${config.color}`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
            {config.label}
        </span>
    );
}

```

### `src/shared/ui/components/Button.tsx`

```typescript
import { type HTMLMotionProps, motion } from "motion/react";
import type { ReactNode } from "react";

type ButtonVariant = "discord" | "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    leadingIcon?: ReactNode;
    trailingIcon?: ReactNode;
    isLoading?: boolean;
    loadingText?: string;
    children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
    discord:
        "bg-discord text-on-discord hover:opacity-90 focus-visible:ring-discord",
    primary:
        "bg-primary text-on-primary hover:opacity-90 focus-visible:ring-primary",
    secondary:
        "bg-surface-high text-on-surface border border-outline-variant hover:bg-surface-high/80 focus-visible:ring-outline",
    ghost: "bg-transparent text-on-surface-variant hover:bg-surface-low focus-visible:ring-outline",
};

const sizeClasses: Record<ButtonSize, string> = {
    sm: "px-3 py-1.5 text-label-md",
    md: "px-4 py-2.5 text-label-lg",
    lg: "px-6 py-3 text-label-lg",
};

const baseClasses =
    "inline-flex items-center justify-center gap-2 rounded-full font-label font-semibold transition-opacity duration-fast ease-out disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

export function Button({
    variant = "primary",
    size = "md",
    leadingIcon,
    trailingIcon,
    isLoading = false,
    loadingText = "Loading…",
    children,
    className = "",
    whileTap = { scale: 0.97 },
    ...props
}: ButtonProps) {
    return (
        <motion.button
            type="button"
            whileTap={whileTap}
            disabled={isLoading || props.disabled}
            aria-busy={isLoading}
            className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
            {...props}
        >
            {isLoading ? (
                <>
                    <svg
                        className="h-4 w-4 animate-spin"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                            fill="none"
                        />
                        <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                    </svg>
                    <span>{loadingText}</span>
                </>
            ) : (
                <>
                    {leadingIcon && (
                        <span aria-hidden="true" className="shrink-0">
                            {leadingIcon}
                        </span>
                    )}
                    <span>{children}</span>
                    {trailingIcon && (
                        <span aria-hidden="true" className="shrink-0">
                            {trailingIcon}
                        </span>
                    )}
                </>
            )}
        </motion.button>
    );
}

```

### `src/shared/ui/components/DiscordIcon.tsx`

```typescript
import type { SVGProps } from "react";

interface DiscordIconProps extends SVGProps<SVGSVGElement> {
    size?: number;
}

export function DiscordIcon({
    size = 24,
    className = "",
    ...props
}: DiscordIconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            width={size}
            height={size}
            className={className}
            aria-hidden="true"
            {...props}
        >
            <path
                d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.442.75-.696 1.124a19.276 19.276 0 0 0-5.325.055.077.077 0 0 0-.032.079 20.774 20.774 0 0 0-.055 5.325.077.077 0 0 0 .079.032c.374.21.75.442 1.125.696a19.791 19.791 0 0 0 1.514 4.885.077.077 0 0 0 .079-.032c.376-.21.75-.443 1.125-.696a20.774 20.774 0 0 0 .055-5.325.077.077 0 0 0-.079-.032 19.276 19.276 0 0 0-5.325-.055.077.077 0 0 0-.032-.079 20.774 20.774 0 0 0-.055-5.325.077.077 0 0 0-.079-.032c-.376-.21-.75-.442-1.125-.696A19.776 19.776 0 0 0 4.37 3.683a.077.077 0 0 0-.032.079c0 .543.086 1.075.238 1.585a.074.074 0 0 0 .079-.037A19.736 19.736 0 0 0 6.115 5.8a.077.077 0 0 0 .032.079 20.774 20.774 0 0 0 5.325.055.077.077 0 0 0 .079-.032c.21-.376.443-.75.696-1.125a19.791 19.791 0 0 0 1.515-4.885.077.077 0 0 0-.079-.032ZM8.964 12.767a15.845 15.845 0 0 1 1.328-3.077 15.113 15.113 0 0 1 2.946-3.094c.583-.373 1.145-.712 1.696-1.017a.083.083 0 0 1 .131.018c.265.147.516.31.75.49a.08.08 0 0 1 .013.118 13.527 13.527 0 0 0-1.113 1.993 13.414 13.414 0 0 0-.468 2.273.079.079 0 0 1-.132.017 14.392 14.392 0 0 1-3.143-1.147.077.077 0 0 1-.032-.126ZM14.91 9.364a1.406 1.406 0 1 1-2.812 0 1.406 1.406 0 0 1 2.812 0Zm-5.527 3.736a13.244 13.244 0 0 1 2.729-.926c.59.067 1.177.156 1.76.266a.084.084 0 0 1 .084.083c-.083.272-.187.54-.31.801a.08.08 0 0 1-.118.012 13.897 13.897 0 0 1-4.145.603.077.077 0 0 1-.078-.078ZM18.4 13.334a.079.079 0 0 1-.032.079 15.15 15.15 0 0 1-2.947 3.094.082.082 0 0 1-.131-.018c-.55-.305-1.112-.644-1.696-1.017a15.825 15.825 0 0 1-1.328-3.077.077.077 0 0 1 .032-.126 14.392 14.392 0 0 1 3.143-1.147.079.079 0 0 1 .132.017 13.414 13.414 0 0 1 2.272.468.077.077 0 0 1 .018.131 13.527 13.527 0 0 1-1.992 1.113.08.08 0 0 1-.013-.118Zm-3.49 4.368a1.406 1.406 0 1 1 0-2.812 1.406 1.406 0 0 1 0 2.812Z"
                fill="currentColor"
            />
        </svg>
    );
}

```

### `src/shared/ui/components/AlertBanner.tsx`

```typescript
import { motion } from "motion/react";
import type { JSX, ReactNode } from "react";

type AlertVariant = "error" | "warning" | "info" | "success";

interface AlertBannerProps {
    variant?: AlertVariant;
    title: string;
    description?: ReactNode;
    onDismiss?: () => void;
    className?: string;
}

const variantClasses: Record<AlertVariant, string> = {
    error: "bg-error/10 border-error/30 text-error",
    warning: "bg-amber/10 border-amber/30 text-amber",
    info: "bg-primary/10 border-primary/30 text-primary",
    success: "bg-success/10 border-success/30 text-success",
};

const iconMap: Record<AlertVariant, JSX.Element> = {
    error: (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5 shrink-0"
            aria-hidden="true"
        >
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
    ),
    warning: (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5 shrink-0"
            aria-hidden="true"
        >
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
    ),
    info: (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5 shrink-0"
            aria-hidden="true"
        >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
    ),
    success: (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5 shrink-0"
            aria-hidden="true"
        >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
    ),
};

export function AlertBanner({
    variant = "info",
    title,
    description,
    onDismiss,
    className = "",
}: AlertBannerProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${variantClasses[variant]} ${className}`}
            role="alert"
        >
            <span className="shrink-0 mt-0.5">{iconMap[variant]}</span>
            <div className="flex-1 min-w-0">
                <p className="font-semibold text-body-lg">{title}</p>
                {description && (
                    <p className="mt-1 text-body text-on-surface-variant/90">
                        {description}
                    </p>
                )}
            </div>
            {onDismiss && (
                <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={onDismiss}
                    className="shrink-0 rounded-lg p-1 text-on-surface-variant/60 hover:text-on-surface hover:bg-white/5 transition-colors"
                    aria-label="Dismiss"
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-4 w-4"
                        aria-hidden="true"
                    >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </motion.button>
            )}
        </motion.div>
    );
}

```

### `src/shared/ui/components/Avatar.tsx`

```typescript
import { User } from "lucide-react";
import type { DiscordUser } from "@/shared/types";

interface AvatarProps {
    user: DiscordUser | null;
    size?: "sm" | "md" | "lg" | "fill";
    className?: string;
    alt?: string;
}

const sizeClasses = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-12 w-12 text-base",
    fill: "h-full w-full text-xs",
};

const iconSizes = { sm: 12, md: 16, lg: 20, fill: 14 };

const ringClasses = {
    sm: "ring-[1.5px]",
    md: "ring-2",
    lg: "ring-2",
    fill: "ring-0",
};

export function Avatar({
    user,
    size = "md",
    className = "",
    alt,
}: AvatarProps) {
    const avatarUrl = user
        ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`
        : null;
    const displayName = user
        ? (user.global_name ?? user.username)
        : "Unknown User";
    const initials = displayName
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    return (
        <div
            role="img"
            aria-label={alt ?? `${displayName}'s avatar`}
            className={`flex items-center justify-center rounded-full bg-linear-to-br from-primary/20 to-discord/20 ring-white/10 ${ringClasses[size]} ${className}`}
        >
            {avatarUrl ? (
                <img
                    src={avatarUrl}
                    alt=""
                    className={`rounded-full object-cover ${sizeClasses[size]}`}
                />
            ) : (
                <span
                    className={`font-semibold text-primary ${sizeClasses[size]}`}
                >
                    {initials || (
                        <User size={iconSizes[size]} strokeWidth={2} />
                    )}
                </span>
            )}
        </div>
    );
}

```

### `src/shared/ui/components/Header.tsx`

```typescript
import { motion } from "motion/react";
import { useDiscordUser } from "../hooks/useDiscordUser";
import { Avatar } from "./Avatar";
import type { ConnectionState } from "./StatusBadge";

interface HeaderProps {
    state: ConnectionState;
}

type StatusConfig = { label: string; dot: string };

const statusConfig: Record<ConnectionState, StatusConfig> = {
    live: { label: "Synced", dot: "bg-success" },
    connecting: { label: "Connecting", dot: "bg-primary" },
    offline: { label: "Disconnected", dot: "bg-outline" },
};

export function Header({ state }: HeaderProps) {
    const { user } = useDiscordUser();
    const config = statusConfig[state];

    return (
        <header className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <span className="font-display font-bold text-lg leading-6 tracking-[-0.2px] text-on-surface">
                    AniKehai
                </span>
                <div className="flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container px-2 py-0.5">
                    <span
                        className={`size-1.5 shrink-0 rounded-full ${config.dot}`}
                    />
                    <span className="font-sans font-semibold text-[11px] leading-3.5 tracking-[0.4px] text-on-surface-variant whitespace-nowrap">
                        {config.label}
                    </span>
                </div>
            </div>

            <motion.div
                initial={{ scale: 0, opacity: 0, rotate: -180 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="size-8 shrink-0 overflow-clip rounded-full border border-outline-variant"
            >
                <Avatar user={user} size="fill" className="h-full w-full" />
            </motion.div>
        </header>
    );
}

```

### `src/shared/ui/components/SectionLabel.tsx`

```typescript
import type { ReactNode } from "react";

interface SectionLabelProps {
    children: ReactNode;
}

export function SectionLabel({ children }: SectionLabelProps) {
    return (
        <p className="font-sans font-semibold text-[11px] leading-3.5 tracking-[0.4px] text-on-surface-variant uppercase">
            {children}
        </p>
    );
}

```

### `src/shared/ui/components/Switch.tsx`

```typescript
interface SwitchProps {
    checked: boolean;
    onChange: (next: boolean) => void;
    label: string;
}

export function Switch({ checked, onChange, label }: SwitchProps) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            onClick={() => onChange(!checked)}
            className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
                checked
                    ? "border-primary/60 bg-primary/30"
                    : "border-outline-variant bg-surface-high"
            }`}
        >
            <span
                className={`absolute top-0.75 size-4 rounded-full transition-all duration-150 ${
                    checked ? "left-5.5 bg-primary" : "left-1 bg-switch-thumb"
                }`}
            />
        </button>
    );
}

```

### `src/shared/ui/components/SettingRow.tsx`

```typescript
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface SettingRowProps {
    label: string;
    description?: string;
    /** Optional leading Lucide icon. */
    icon?: LucideIcon;
    /** `text-*` token class that colours the leading icon. */
    iconClassName?: string;
    /** Trailing control, e.g. a switch or a select. */
    children: ReactNode;
}

export function SettingRow({
    label,
    description,
    icon: Icon,
    iconClassName = "text-on-surface-variant",
    children,
}: SettingRowProps) {
    return (
        <div className="flex items-center justify-between gap-3 rounded-md border border-outline-variant bg-surface-container px-3 py-2">
            <div className="flex min-w-0 items-center gap-3">
                {Icon && (
                    <Icon
                        size={15}
                        className={`shrink-0 ${iconClassName}`}
                        aria-hidden="true"
                    />
                )}
                <div className="flex min-w-0 flex-col">
                    <p className="font-sans font-semibold text-[13px] leading-4.5 text-on-surface">
                        {label}
                    </p>
                    {description && (
                        <p className="font-sans font-normal text-[12px] leading-4 text-on-surface-variant">
                            {description}
                        </p>
                    )}
                </div>
            </div>
            {children}
        </div>
    );
}

```

### `src/shared/ui/components/ToggleSwitch.tsx`

```typescript
import type { LucideIcon } from "lucide-react";
import { SettingRow } from "./SettingRow";
import { Switch } from "./Switch";

interface ToggleSwitchProps {
    checked: boolean;
    onChange: (next: boolean) => void;
    label: string;
    description?: string;
    icon?: LucideIcon;
    iconClassName?: string;
}

export function ToggleSwitch({
    checked,
    onChange,
    label,
    description,
    icon,
    iconClassName,
}: ToggleSwitchProps) {
    return (
        <SettingRow
            label={label}
            description={description}
            icon={icon}
            iconClassName={iconClassName}
        >
            <Switch checked={checked} onChange={onChange} label={label} />
        </SettingRow>
    );
}

```

### `src/shared/ui/components/PageShell.tsx`

```typescript
import { MessagesSquare } from "lucide-react";
import type { ReactNode } from "react";
import { browser } from "wxt/browser";
import { DISCORD_SERVER_URL } from "@/shared/constants";
import { getExtensionVersion } from "@/shared/version";
import { Pill } from "./Pill";

type PageName = "welcome" | "changelog";

interface PageShellProps {
    /** Which page is currently shown (drives nav highlight + footer link). */
    active: PageName;
    children: ReactNode;
    /** Vertical padding of <main>. Welcome uses py-10, changelog py-12. */
    mainClassName?: string;
}

const welcomeUrl = browser.runtime.getURL("/welcome.html") as string;
const changelogUrl = browser.runtime.getURL("/changelog.html") as string;

function NavLink({
    href,
    active,
    children,
}: {
    href: string;
    active: boolean;
    children: ReactNode;
}) {
    return (
        <a
            href={href}
            aria-current={active ? "page" : undefined}
            className={`font-sans text-[13px] font-semibold leading-[18px] transition-colors ${
                active
                    ? "text-primary"
                    : "text-on-surface-variant hover:text-on-surface"
            }`}
        >
            {children}
        </a>
    );
}

function FooterLink({
    href,
    highlighted = false,
    external = false,
    children,
}: {
    href: string;
    highlighted?: boolean;
    external?: boolean;
    children: ReactNode;
}) {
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
                                href={welcomeUrl}
                                active={active === "welcome"}
                            >
                                Welcome
                            </NavLink>
                            <NavLink
                                href={changelogUrl}
                                active={active === "changelog"}
                            >
                                Changelog
                            </NavLink>
                            {active === "changelog" && (
                                <a
                                    href={DISCORD_SERVER_URL}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container px-[17px] py-[9px] transition-colors hover:border-primary/40"
                                >
                                    <MessagesSquare
                                        size={15}
                                        className="text-discord"
                                        aria-hidden="true"
                                    />
                                    <span className="font-sans text-[13px] font-semibold leading-[18px] text-on-surface">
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
                            <FooterLink href={changelogUrl} highlighted>
                                Changelog
                            </FooterLink>
                        ) : (
                            <FooterLink href={welcomeUrl} highlighted>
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

```

### `src/shared/ui/components/SectionHeader.tsx`

```typescript
import type { ReactNode } from "react";

interface SectionHeaderProps {
    eyebrow: string;
    title: string;
    /** Optional trailing element, usually a <Pill />. */
    badge?: ReactNode;
}

export function SectionHeader({ eyebrow, title, badge }: SectionHeaderProps) {
    return (
        <div className="flex w-full items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
                <p className="font-sans text-[11px] font-semibold uppercase leading-3.5 tracking-[0.4px] text-primary">
                    {eyebrow}
                </p>
                <h2 className="font-display text-[18px] font-bold leading-6 tracking-[-0.2px] text-on-surface">
                    {title}
                </h2>
            </div>
            {badge}
        </div>
    );
}

```

### `src/shared/ui/components/Pill.tsx`

```typescript
import type { ReactNode } from "react";

interface PillProps {
    children: ReactNode;
    className?: string;
}

/** Small rounded meta badge (version, period, counts). */
export function Pill({ children, className = "" }: PillProps) {
    return (
        <span
            className={`inline-flex items-center whitespace-nowrap rounded-full border border-outline-variant bg-surface-container px-2.5 py-[3px] font-sans text-[11px] font-medium leading-3.5 text-on-surface-variant ${className}`}
        >
            {children}
        </span>
    );
}

```

### `src/shared/ui/hooks/useDiscordUser.ts`

```typescript
import { useCallback, useEffect, useState } from "react";
import { browser } from "wxt/browser";
import {
    fetchDiscordUser,
    getAvatarUrl,
    getBannerUrl,
    getDisplayName,
} from "@/domains/discord";
import type { DiscordUser } from "@/shared/types";

export interface UseDiscordUserReturn {
    user: DiscordUser | null;
    avatarUrl: string | null;
    bannerUrl: string | null;
    displayName: string;
    isLoading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
}

export function useDiscordUser(): UseDiscordUserReturn {
    const [user, setUser] = useState<DiscordUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchUser = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const userData = await fetchDiscordUser();
            setUser(userData);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to fetch user",
            );
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    // React to Discord user data written by the background service worker
    // (e.g., after OAuth completes or the user profile is refreshed).
    useEffect(() => {
        const onStorageChanged = (
            changes: Record<string, { newValue?: unknown; oldValue?: unknown }>,
            area: string,
        ) => {
            if (area !== "local") return;
            const next = changes.discord_user_data?.newValue;
            if (next && typeof next === "object") {
                setUser(next as DiscordUser);
            }
        };

        browser.storage.onChanged.addListener(onStorageChanged);
        return () => browser.storage.onChanged.removeListener(onStorageChanged);
    }, []);

    const avatarUrl = user ? getAvatarUrl(user) : null;
    const bannerUrl = user ? getBannerUrl(user) : null;
    const displayName = user ? getDisplayName(user) : "Not logged in";

    return {
        user,
        avatarUrl,
        bannerUrl,
        displayName,
        isLoading,
        error,
        refetch: fetchUser,
    };
}
```

### `src/shared/ui/hooks/useExtensionStatus.ts`

```typescript
import { useCallback, useEffect, useRef, useState } from "react";
import { browser } from "wxt/browser";
import {
    showEpisodeTitle,
    showProgressBar,
    titleAsActivityName,
} from "@/domains/customization";
import { fetchDiscordUser } from "@/domains/discord";
import { fetchUserStats, updateLeaderboardOptIn } from "@/domains/leaderboard";
import { logger } from "@/shared/logger";
import {
    activityEnabled,
    backendJwt,
    checkActivityInterval,
    currentAnimeState,
    disabledSites,
    isGatewayReady as isGatewayReadyStorage,
    leaderboardOptIn,
    privacyEnabled,
    resetActivityTimeout,
    telemetryEnabled,
    userStats as userStatsStorage,
} from "@/shared/storage";
import type {
    AnimeState,
    UserStatsStorageData,
    ViewName,
} from "../../../shared/types";
import {
    getStatus,
    loginDiscord,
    logoutDiscord,
    setActivityEnabled,
    setCheckActivityInterval,
    setPrivacyEnabled,
    setResetActivityTimeout,
} from "../lib/runtime-messages";

export function useExtensionStatus() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isGatewayReady, setIsGatewayReady] = useState(false);
    const [activityEnabledState, setActivityEnabledState] = useState(true);
    const [privacyEnabledState, setPrivacyEnabledState] = useState(false);
    const [resetActivityTimeoutState, setResetActivityTimeoutState] =
        useState(10);
    const [checkActivityIntervalState, setCheckActivityIntervalState] =
        useState(5);
    const [showEpisodeTitleState, setShowEpisodeTitleState] = useState(true);
    const [showProgressBarState, setShowProgressBarState] = useState(true);
    const [titleAsActivityNameState, setTitleAsActivityNameState] =
        useState(true);
    const [disabledSitesState, setDisabledSitesState] = useState<string[]>([]);
    const [leaderboardOptInState, setLeaderboardOptInState] = useState(false);
    const [telemetryEnabledState, setTelemetryEnabledState] = useState(true);
    const [userStats, setUserStats] = useState<UserStatsStorageData | null>(
        null,
    );
    const [currentAnime, setCurrentAnime] = useState<AnimeState | null>(null);
    const [isBootstrapping, setIsBootstrapping] = useState(true);
    const [isAuthLoading, setIsAuthLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [view, setView] = useState<ViewName>("home");

    const unwatchRefs = useRef<Array<() => void>>([]);

    const refresh = useCallback(async () => {
        try {
            const res = await getStatus();
            setIsAuthenticated(res.hasToken);
            setIsGatewayReady(res.isGatewayReady);

            if (res.authError) {
                setError(res.authError);
                setIsAuthLoading(false);
                await browser.storage.local.remove("auth_error");
            } else if (res.hasToken) {
                setIsAuthLoading(false);
                setError(null);
                // Fetch fresh user stats when authenticated
                void fetchUserStats();
            }
        } catch (err) {
            logger.error("[popup] failed to read status", err);
        }
    }, []);

    useEffect(() => {
        let mounted = true;

        // Read initial values from storage and bootstrap auth status
        (async () => {
            try {
                const [
                    activityEnabledValue,
                    privacyEnabledValue,
                    resetActivityTimeoutValue,
                    checkActivityIntervalValue,
                    showEpisodeTitleValue,
                    showProgressBarValue,
                    titleAsActivityNameValue,
                    disabledSitesValue,
                    leaderboardOptInValue,
                    telemetryEnabledValue,
                    isGatewayReadyValue,
                    userStatsValue,
                ] = await Promise.all([
                    activityEnabled.getValue(),
                    privacyEnabled.getValue(),
                    resetActivityTimeout.getValue(),
                    checkActivityInterval.getValue(),
                    showEpisodeTitle.getValue(),
                    showProgressBar.getValue(),
                    titleAsActivityName.getValue(),
                    disabledSites.getValue(),
                    leaderboardOptIn.getValue(),
                    telemetryEnabled.getValue(),
                    isGatewayReadyStorage.getValue(),
                    userStatsStorage.getValue(),
                ]);

                if (!mounted) return;

                setActivityEnabledState(activityEnabledValue);
                setPrivacyEnabledState(privacyEnabledValue);
                setResetActivityTimeoutState(resetActivityTimeoutValue);
                setCheckActivityIntervalState(checkActivityIntervalValue);
                setShowEpisodeTitleState(showEpisodeTitleValue);
                setShowProgressBarState(showProgressBarValue);
                setTitleAsActivityNameState(titleAsActivityNameValue);
                setDisabledSitesState(disabledSitesValue ?? []);
                setLeaderboardOptInState(leaderboardOptInValue);
                setTelemetryEnabledState(telemetryEnabledValue);
                setIsGatewayReady(isGatewayReadyValue);
                setUserStats(userStatsValue);

                // Bootstrap auth status by calling refresh() before clearing isBootstrapping
                await refresh();
                if (mounted) setIsBootstrapping(false);
            } catch (err) {
                logger.error("[popup] failed to read initial storage", err);
                if (mounted) setIsBootstrapping(false);
            }
        })();

        const unwatchActivity = activityEnabled.watch((value) => {
            setActivityEnabledState(value);
        });
        unwatchRefs.current.push(unwatchActivity);

        const unwatchPrivacy = privacyEnabled.watch((value) => {
            setPrivacyEnabledState(value);
        });
        unwatchRefs.current.push(unwatchPrivacy);

        const unwatchResetTimeout = resetActivityTimeout.watch((value) => {
            setResetActivityTimeoutState(value);
        });
        unwatchRefs.current.push(unwatchResetTimeout);

        const unwatchCheckInterval = checkActivityInterval.watch((value) => {
            setCheckActivityIntervalState(value);
        });
        unwatchRefs.current.push(unwatchCheckInterval);

        const unwatchShowEpisodeTitle = showEpisodeTitle.watch((value) => {
            setShowEpisodeTitleState(value);
        });
        unwatchRefs.current.push(unwatchShowEpisodeTitle);

        const unwatchShowProgressBar = showProgressBar.watch((value) => {
            setShowProgressBarState(value);
        });
        unwatchRefs.current.push(unwatchShowProgressBar);

        const unwatchTitleAsActivityName = titleAsActivityName.watch(
            (value) => {
                setTitleAsActivityNameState(value);
            },
        );
        unwatchRefs.current.push(unwatchTitleAsActivityName);

        const unwatchDisabledSites = disabledSites.watch((value) => {
            setDisabledSitesState(value ?? []);
        });
        unwatchRefs.current.push(unwatchDisabledSites);

        const unwatchLeaderboardOptIn = leaderboardOptIn.watch(
            (value: boolean) => {
                setLeaderboardOptInState(value);
            },
        );
        unwatchRefs.current.push(unwatchLeaderboardOptIn);

        const unwatchTelemetryEnabled = telemetryEnabled.watch(
            (value: boolean) => {
                setTelemetryEnabledState(value);
            },
        );
        unwatchRefs.current.push(unwatchTelemetryEnabled);

        const unwatchUserStats = userStatsStorage.watch(
            (value: UserStatsStorageData | null) => {
                setUserStats(value);
            },
        );
        unwatchRefs.current.push(unwatchUserStats);

        // Watch backend JWT - fetch user stats when JWT becomes available
        const unwatchBackendJwt = backendJwt.watch((jwt: string | null) => {
            if (jwt) {
                void fetchUserStats();
            }
        });
        unwatchRefs.current.push(unwatchBackendJwt);

        const unwatchIsGatewayReady = isGatewayReadyStorage.watch((ready) => {
            setIsGatewayReady(ready);
            if (ready) {
                setIsAuthLoading(false);
            }
        });
        unwatchRefs.current.push(unwatchIsGatewayReady);

        // Watch current anime state from background (reactive, no polling)
        const unwatchCurrentAnime = currentAnimeState.watch((anime) => {
            setCurrentAnime(anime);
        });
        unwatchRefs.current.push(unwatchCurrentAnime);

        // Read initial current anime state
        currentAnimeState.getValue().then(setCurrentAnime);

        // Reactive storage listener for discord_token and auth_error changes
        const onStorageChanged = (
            changes: Record<string, { newValue?: unknown; oldValue?: unknown }>,
            areaName: string,
        ) => {
            if (areaName !== "local") return;

            if (changes.discord_token) {
                const nextToken = changes.discord_token.newValue;
                const hasToken =
                    typeof nextToken === "string" && nextToken.length > 0;
                setIsAuthenticated(hasToken);
                if (!hasToken) {
                    setIsGatewayReady(false);
                } else {
                    // Token added (e.g., OAuth completed in another tab) - refresh full status
                    void refresh();
                }
            }

            if (changes.auth_error) {
                const nextError = changes.auth_error.newValue;
                if (typeof nextError === "string" && nextError.length > 0) {
                    setError(nextError);
                    setIsAuthLoading(false);
                    void browser.storage.local.remove("auth_error");
                }
            }
        };

        browser.storage.onChanged.addListener(onStorageChanged);

        return () => {
            mounted = false;
            browser.storage.onChanged.removeListener(onStorageChanged);
            for (const unwatch of unwatchRefs.current) {
                unwatch();
            }
            unwatchRefs.current = [];
        };
    }, [refresh]);

    const login = useCallback(async () => {
        setIsAuthLoading(true);
        setError(null);
        try {
            const res = await loginDiscord();
            if (res?.status === "failed") {
                setError(res?.error ?? "Login was cancelled or failed.");
                setIsAuthLoading(false);
            }
            await refresh();
            await fetchDiscordUser();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong.",
            );
            setIsAuthLoading(false);
        }
    }, [refresh]);

    const logout = useCallback(async () => {
        await logoutDiscord();
        setIsAuthenticated(false);
        setIsGatewayReady(false);
        setCurrentAnime(null);
        setView("home");
    }, []);

    const toggleActivity = useCallback(
        async (next: boolean) => {
            const previous = activityEnabledState;
            setActivityEnabledState(next);
            try {
                await setActivityEnabled(next);
            } catch (err) {
                logger.error("[popup] failed to update activity flag", err);
                setActivityEnabledState(previous);
            }
        },
        [activityEnabledState],
    );

    const togglePrivacy = useCallback(
        async (next: boolean) => {
            const previous = privacyEnabledState;
            setPrivacyEnabledState(next);
            try {
                await setPrivacyEnabled(next);
            } catch (err) {
                logger.error("[popup] failed to update privacy flag", err);
                setPrivacyEnabledState(previous);
            }
        },
        [privacyEnabledState],
    );

    const updateResetActivityTimeout = useCallback(
        async (next: number) => {
            const previous = resetActivityTimeoutState;
            setResetActivityTimeoutState(next);
            try {
                await setResetActivityTimeout(next);
            } catch (err) {
                logger.error(
                    "[popup] failed to update reset activity timeout",
                    err,
                );
                setResetActivityTimeoutState(previous);
            }
        },
        [resetActivityTimeoutState],
    );

    const updateCheckActivityInterval = useCallback(
        async (next: number) => {
            const previous = checkActivityIntervalState;
            setCheckActivityIntervalState(next);
            try {
                await setCheckActivityInterval(next);
            } catch (err) {
                logger.error(
                    "[popup] failed to update check activity interval",
                    err,
                );
                setCheckActivityIntervalState(previous);
            }
        },
        [checkActivityIntervalState],
    );

    const toggleShowEpisodeTitle = useCallback(
        async (next: boolean) => {
            const previous = showEpisodeTitleState;
            setShowEpisodeTitleState(next);
            try {
                await showEpisodeTitle.setValue(next);
            } catch (err) {
                logger.error(
                    "[popup] failed to update show episode title",
                    err,
                );
                setShowEpisodeTitleState(previous);
            }
        },
        [showEpisodeTitleState],
    );

    const toggleShowProgressBar = useCallback(
        async (next: boolean) => {
            const previous = showProgressBarState;
            setShowProgressBarState(next);
            try {
                await showProgressBar.setValue(next);
            } catch (err) {
                logger.error("[popup] failed to update show progress bar", err);
                setShowProgressBarState(previous);
            }
        },
        [showProgressBarState],
    );

    const toggleTitleAsActivityName = useCallback(
        async (next: boolean) => {
            const previous = titleAsActivityNameState;
            setTitleAsActivityNameState(next);
            try {
                await titleAsActivityName.setValue(next);
            } catch (err) {
                logger.error(
                    "[popup] failed to update title as activity name",
                    err,
                );
                setTitleAsActivityNameState(previous);
            }
        },
        [titleAsActivityNameState],
    );

    const toggleDisabledSite = useCallback(
        async (siteKey: string) => {
            const newDisabled = disabledSitesState.includes(siteKey)
                ? disabledSitesState.filter((s) => s !== siteKey)
                : [...disabledSitesState, siteKey];
            setDisabledSitesState(newDisabled);
            try {
                await disabledSites.setValue(newDisabled);
            } catch (err) {
                logger.error("[popup] failed to update disabled sites", err);
                setDisabledSitesState(disabledSitesState);
            }
        },
        [disabledSitesState],
    );

    const toggleLeaderboardOptIn = useCallback(
        async (next: boolean) => {
            const previous = leaderboardOptInState;
            setLeaderboardOptInState(next);
            try {
                await leaderboardOptIn.setValue(next);
                // Also update via API if authenticated
                if (isAuthenticated) {
                    await updateLeaderboardOptIn(next);
                }
            } catch (err) {
                logger.error(
                    "[popup] failed to update leaderboard opt-in",
                    err,
                );
                setLeaderboardOptInState(previous);
            }
        },
        [leaderboardOptInState, isAuthenticated],
    );

    const toggleTelemetryEnabled = useCallback(
        async (next: boolean) => {
            const previous = telemetryEnabledState;
            setTelemetryEnabledState(next);
            try {
                await telemetryEnabled.setValue(next);
            } catch (err) {
                logger.error("[popup] failed to update telemetry enabled", err);
                setTelemetryEnabledState(previous);
            }
        },
        [telemetryEnabledState],
    );

    const refreshUserStats = useCallback(async () => {
        if (isAuthenticated) {
            await fetchUserStats();
        }
    }, [isAuthenticated]);

    return {
        isAuthenticated,
        isGatewayReady,
        activityEnabled: activityEnabledState,
        privacyEnabled: privacyEnabledState,
        resetActivityTimeout: resetActivityTimeoutState,
        checkActivityInterval: checkActivityIntervalState,
        showEpisodeTitle: showEpisodeTitleState,
        showProgressBar: showProgressBarState,
        titleAsActivityName: titleAsActivityNameState,
        disabledSites: disabledSitesState,
        leaderboardOptIn: leaderboardOptInState,
        telemetryEnabled: telemetryEnabledState,
        userStats,
        currentAnime,
        isBootstrapping,
        isAuthLoading,
        error,
        view,
        setView,
        login,
        logout,
        toggleActivity,
        togglePrivacy,
        updateResetActivityTimeout,
        updateCheckActivityInterval,
        toggleShowEpisodeTitle,
        toggleShowProgressBar,
        toggleTitleAsActivityName,
        toggleDisabledSite,
        toggleLeaderboardOptIn,
        toggleTelemetryEnabled,
        refreshUserStats,
    };
}

export type ExtensionStatus = ReturnType<typeof useExtensionStatus>;
```

### `src/shared/ui/lib/runtime-messages.ts`

```typescript
import type {
    LoginResponse,
    SimpleResponse,
    StatusResponse,
} from "../../../shared/types";

export function getStatus(): Promise<StatusResponse> {
    return browser.runtime.sendMessage({ type: "GET_STATUS" });
}

export function loginDiscord(): Promise<LoginResponse> {
    return browser.runtime.sendMessage({ type: "LOGIN_DISCORD" });
}

export function logoutDiscord(): Promise<SimpleResponse> {
    return browser.runtime.sendMessage({ type: "LOGOUT_DISCORD" });
}

export function setActivityEnabled(enabled: boolean): Promise<SimpleResponse> {
    return browser.runtime.sendMessage({
        type: "SET_ACTIVITY_ENABLED",
        enabled,
    });
}

export function setPrivacyEnabled(enabled: boolean): Promise<SimpleResponse> {
    return browser.runtime.sendMessage({
        type: "SET_PRIVACY_ENABLED",
        enabled,
    });
}

export function setResetActivityTimeout(
    value: number,
): Promise<SimpleResponse> {
    return browser.runtime.sendMessage({
        type: "SET_RESET_ACTIVITY_TIMEOUT",
        value,
    });
}

export function setCheckActivityInterval(
    value: number,
): Promise<SimpleResponse> {
    return browser.runtime.sendMessage({
        type: "SET_CHECK_ACTIVITY_INTERVAL",
        value,
    });
}
```

### `src/shared/ui/global.css`

```css
@import "tailwindcss";

@font-face {
    font-family: "Space Grotesk";
    src: url("/fonts/space-grotesk.ttf") format("truetype");
    font-weight: 300 700;
    font-display: swap;
    font-style: normal;
}

@font-face {
    font-family: "Geist";
    src: url("/fonts/geist.ttf") format("truetype");
    font-weight: 100 900;
    font-display: swap;
    font-style: normal;
}

@font-face {
    font-family: "Space Mono";
    src: url("/fonts/space-mono.ttf") format("truetype");
    font-weight: 400 700;
    font-display: swap;
    font-style: normal;
}

:root {
    /* Surfaces & Borders */
    --color-surface: #13141a;
    --color-surface-low: #191b23;
    --color-surface-container: #1e202a;
    --color-surface-high: #272a36;
    --color-outline-variant: #2c2f3e;
    --color-outline: #6e7489;

    /* Text & Accents */
    --color-on-surface: #f1f5f9;
    --color-on-surface-variant: #9ba1b4;
    --color-primary: #22d3ee;
    --color-on-primary: #042f38;
    --color-primary-container: #0e4a57;
    --color-on-primary-container: #a5f3fc;
    --color-switch-thumb: #94a3b8;
    --color-idle: #94a3b8;
    --color-discord: #5865f2;
    --color-success: #34d399;
    --color-error: #f87171;
    --color-amber: #ffb454;

    /* Typography */
    --font-display: "Space Grotesk", ui-sans-serif, system-ui, sans-serif;
    --font-sans: "Geist", ui-sans-serif, system-ui, sans-serif;
    --font-mono: "Space Mono", ui-monospace, SFMono-Regular, monospace;

    /* Border Radius */
    --radius-sm: 8px;
    --radius-md: 12px;
    --radius-lg: 16px;
    --radius-xl: 20px;
    --radius-full: 9999px;

    /* Duration */
    --duration-fast: 150ms;
    --duration-normal: 220ms;
    --duration-slow: 300ms;
}

@theme {
    /* Surfaces */
    --color-surface: var(--color-surface);
    --color-surface-low: var(--color-surface-low);
    --color-surface-container: var(--color-surface-container);
    --color-surface-high: var(--color-surface-high);

    /* Borders */
    --color-outline-variant: var(--color-outline-variant);
    --color-outline: var(--color-outline);

    /* Text */
    --color-on-surface: var(--color-on-surface);
    --color-on-surface-variant: var(--color-on-surface-variant);

    /* Accents */
    --color-primary: var(--color-primary);
    --color-on-primary: var(--color-on-primary);
    --color-primary-container: var(--color-primary-container);
    --color-on-primary-container: var(--color-on-primary-container);
    --color-switch-thumb: var(--color-switch-thumb);
    --color-idle: var(--color-idle);
    --color-discord: var(--color-discord);
    --color-success: var(--color-success);
    --color-error: var(--color-error);
    --color-amber: var(--color-amber);

    /* Typography */
    --font-display: var(--font-display);
    --font-sans: var(--font-sans);
    --font-mono: var(--font-mono);

    /* Border Radius */
    --radius-sm: var(--radius-sm);
    --radius-md: var(--radius-md);
    --radius-lg: var(--radius-lg);
    --radius-xl: var(--radius-xl);
    --radius-full: var(--radius-full);

    /* Duration */
    --duration-fast: var(--duration-fast);
    --duration-normal: var(--duration-normal);
    --duration-slow: var(--duration-slow);
}

/* Default page styles */
html,
body {
    margin: 0;
    min-height: 100vh;
    background-color: var(--color-surface);
    color: var(--color-on-surface);
    color-scheme: dark;
    font-family: var(--font-sans);
}

/* Popup surface - locked to 450x600 */
html[data-surface="popup"],
html[data-surface="popup"] body,
html[data-surface="popup"] #root {
    width: 450px;
    height: 600px;
    min-height: 600px;
    max-height: 600px;
    overflow: hidden;
}

@media (prefers-reduced-motion: reduce) {
    * {
        /* biome-ignore lint/complexity/noImportantStyles: Required for accessibility to override all animations */
        animation: none !important;
        /* biome-ignore lint/complexity/noImportantStyles: Required for accessibility to override all transitions */
        transition: none !important;
    }
}

/* Focus visible styles */
:focus-visible {
    outline: none;
    box-shadow:
        0 0 0 2px var(--color-primary),
        0 0 0 4px var(--color-surface);
}

/* Scrollbar styling: thin, low-contrast pill that brightens on hover.
   The 8px track holds a 4px thumb (2px transparent inset on each side). */
:root {
    --scrollbar-size: 8px;
}

::-webkit-scrollbar {
    width: var(--scrollbar-size);
    height: var(--scrollbar-size);
}

::-webkit-scrollbar-track,
::-webkit-scrollbar-corner {
    background: transparent;
}

::-webkit-scrollbar-thumb {
    background-color: color-mix(
        in srgb,
        var(--color-on-surface-variant) 22%,
        transparent
    );
    background-clip: padding-box;
    border: 2px solid transparent;
    border-radius: var(--radius-full);
    transition: background-color 150ms ease;
}

::-webkit-scrollbar-thumb:hover {
    background-color: color-mix(
        in srgb,
        var(--color-on-surface-variant) 45%,
        transparent
    );
}

/* Selection */
::selection {
    background: var(--color-primary);
    color: var(--color-on-primary);
}
```

### `src/shared/sanitize.ts`

```typescript
import { logger } from "./logger";

export const MAX_TITLE_LENGTH = 128;

export const MAX_EPISODE_LENGTH = 64;

export const MAX_EPISODE_NAME_LENGTH = 128;

export const MAX_STATE_LENGTH = 128;

export const MAX_COVER_URL_LENGTH = 2048;

export const ALLOWED_COVER_DOMAINS = [
    // media CDN
    "anilist.co",
    "cdn.myanimelist.net",
    "image.tmdb.org",
    // Site owned image hosts
    "cdn.anipixcdn.co",
    "aniwaves.ru",
    "hianime.fm",
    "myanimexadmin.online",
    "aniwatch.cx",
    "kaa.lt",
    "voir-anime.to",
];

// biome-ignore lint/suspicious/noControlCharactersInRegex: stripping control characters from scraped metadata is the point of this regex
const CONTROL_CHARACTERS = /[\x00-\x1F\x7F]/g;

export function sanitizeString(
    input: string | null | undefined,
    maxLength: number,
): string {
    if (typeof input !== "string" || input.length === 0) return "";

    return input.replace(CONTROL_CHARACTERS, "").trim().slice(0, maxLength);
}

const isAllowedCoverHost = (hostname: string) =>
    ALLOWED_COVER_DOMAINS.some(
        (domain) => hostname === domain || hostname.endsWith(`.${domain}`),
    );

export function sanitizeCoverUrl(url: string | null | undefined): string {
    if (typeof url !== "string") return "";

    const trimmed = url.trim();
    if (!trimmed) return "";

    let parsed: URL;
    try {
        parsed = new URL(trimmed);
    } catch {
        logger.warn("[sanitize] Rejected malformed cover URL");
        return "";
    }

    if (parsed.protocol !== "https:") {
        logger.warn(
            "[sanitize] Rejected non-HTTPS cover URL:",
            parsed.hostname,
        );
        return "";
    }

    if (parsed.username || parsed.password) {
        logger.warn(
            "[sanitize] Rejected cover URL with credentials:",
            parsed.hostname,
        );
        return "";
    }

    if (!isAllowedCoverHost(parsed.hostname)) {
        logger.warn(
            "[sanitize] Rejected cover URL from untrusted domain:",
            parsed.hostname,
        );
        return "";
    }

    return trimmed.slice(0, MAX_COVER_URL_LENGTH);
}
```

### `src/shared/storage/activityEnabled.ts`

```typescript
import { storage } from "wxt/utils/storage";

export const activityEnabled = storage.defineItem("local:activity_enabled", {
    fallback: true,
});
```

### `src/shared/storage/privacyEnabled.ts`

```typescript
import { storage } from "wxt/utils/storage";

export const privacyEnabled = storage.defineItem("local:privacy_enabled", {
    fallback: false,
});
```

### `src/shared/storage/resetActivityTimeout.ts`

```typescript
import { storage } from "wxt/utils/storage";

export const resetActivityTimeout = storage.defineItem(
    "local:reset_activity_timeout",
    {
        fallback: 10,
    },
);
```

### `src/shared/storage/checkActivityInterval.ts`

```typescript
import { storage } from "wxt/utils/storage";

export const checkActivityInterval = storage.defineItem(
    "local:check_activity_interval",
    {
        fallback: 5,
    },
);
```

### `src/shared/storage/disabledSites.ts`

```typescript
import { storage } from "wxt/utils/storage";

export const disabledSites = storage.defineItem("local:disabled_sites", {
    fallback: [] as string[],
});
```

### `src/shared/storage/leaderboardOptIn.ts`

```typescript
import { storage } from "wxt/utils/storage";

export const leaderboardOptIn = storage.defineItem("local:leaderboard_opt_in", {
    fallback: false,
});
```

### `src/shared/storage/telemetryEnabled.ts`

```typescript
import { storage } from "wxt/utils/storage";

export const telemetryEnabled = storage.defineItem("local:telemetry_enabled", {
    fallback: true,
});
```

### `src/shared/storage/showProgressBar.ts`

```typescript
import { storage } from "wxt/utils/storage";

export const showProgressBar = storage.defineItem<boolean>(
    "local:show_progress_bar",
    {
        fallback: true,
    },
);
```

### `src/shared/storage/showEpisodeTitle.ts`

```typescript
import { storage } from "wxt/utils/storage";

export const showEpisodeTitle = storage.defineItem<boolean>(
    "local:show_episode_title",
    {
        fallback: true,
    },
);
```

### `src/shared/storage/currentAnime.ts`

```typescript
import { storage } from "wxt/utils/storage";
import type { AnimeState } from "@/shared/types";

export const currentAnimeState = storage.defineItem<AnimeState | null>(
    "session:current_anime",
    {
        fallback: null,
    },
);
```

### `src/shared/storage/titleAsActivityName.ts`

```typescript
import { storage } from "wxt/utils/storage";

export const titleAsActivityName = storage.defineItem<boolean>(
    "local:title_as_activity_name",
    {
        fallback: true,
    },
);
```

### `src/shared/storage/contentScriptsInjected.ts`

```typescript
import { storage } from "wxt/utils/storage";

export const contentScriptsInjected = storage.defineItem<string | null>(
    "session:content_scripts_injected",
    {
        fallback: null,
    },
);
```

### `src/shared/storage/isGatewayReady.ts`

```typescript
import { storage } from "wxt/utils/storage";

export const isGatewayReady = storage.defineItem<boolean>(
    "session:is_gateway_ready",
    {
        fallback: false,
    },
);
```

### `src/shared/storage/backendJwt.ts`

```typescript
import { storage } from "wxt/utils/storage";

export const backendJwt = storage.defineItem<string | null>(
    "local:backend_jwt",
    {
        fallback: null,
    },
);
```

### `src/shared/storage/changelogs.ts`

```typescript
import { storage } from "wxt/utils/storage";
import type { ChangelogEntry } from "@/shared/api";

export const changelogs = storage.defineItem<ChangelogEntry[]>(
    "local:changelogs",
    {
        fallback: [],
    },
);
```

### `src/shared/storage/leaderboard.ts`

```typescript
import { storage } from "wxt/utils/storage";
import type {
    LeaderboardEntry,
    LeaderboardPeriod,
    UserPeriodStat,
} from "@/shared/api";

export interface LeaderboardStorageData {
    period: LeaderboardPeriod;
    entries: LeaderboardEntry[];
    fetchedAt: number;
}

export const leaderboard = storage.defineItem<LeaderboardStorageData | null>(
    "local:leaderboard",
    {
        fallback: null,
    },
);

export interface UserStatsStorageData {
    isGuildMember: boolean;
    leaderboardOptIn: boolean;
    inviteUrl: string | null;
    stats: {
        daily: UserPeriodStat;
        weekly: UserPeriodStat;
        monthly: UserPeriodStat;
        allTime: UserPeriodStat;
    };
    user: {
        discordId: string;
        username: string;
        globalName: string | null;
        avatarUrl: string | null;
    };
    fetchedAt: number;
}

export const userStats = storage.defineItem<UserStatsStorageData | null>(
    "local:user_stats",
    {
        fallback: null,
    },
);
```

### `src/shared/storage/index.ts`

```typescript
export { activityEnabled } from "./activityEnabled";
export { backendJwt } from "./backendJwt";
export { changelogs } from "./changelogs";
export { checkActivityInterval } from "./checkActivityInterval";
export { contentScriptsInjected } from "./contentScriptsInjected";
export { currentAnimeState } from "./currentAnime";
export { disabledSites } from "./disabledSites";
export { installId } from "./installId";
export { isGatewayReady } from "./isGatewayReady";
export { leaderboard, userStats } from "./leaderboard";
export { leaderboardOptIn } from "./leaderboardOptIn";
export { privacyEnabled } from "./privacyEnabled";
export { resetActivityTimeout } from "./resetActivityTimeout";
export { showEpisodeTitle } from "./showEpisodeTitle";
export { showProgressBar } from "./showProgressBar";
export { telemetryEnabled } from "./telemetryEnabled";
export { titleAsActivityName } from "./titleAsActivityName";
```

### `src/shared/storage/installId.ts`

```typescript
import { storage } from "wxt/utils/storage";

export const installId = storage.defineItem<string>("local:install_id", {
    fallback: "",
});
```

### `src/shared/logger.ts`

```typescript
let isEnabled = false;
let currentEntrypoint = "background";

/**
 * Evaluate lazy function arguments (functions) to their resolved values.
 */
function evaluateArgs(args: unknown[]): unknown[] {
    return args.map((arg) => (typeof arg === "function" ? arg() : arg));
}

/**
 * Sanitize log data for console output.
 */
function sanitizeLogData(
    data: unknown[],
): Record<string, string | number | boolean> {
    const result: Record<string, string | number | boolean> = {};
    for (let i = 0; i < data.length; i++) {
        const value = data[i];
        if (value instanceof Error) {
            result[`error_${i}`] = `${value.name}: ${value.message}`;
            if (value.stack) {
                result[`stack_${i}`] = value.stack.slice(0, 200);
            }
        } else if (value && typeof value === "object") {
            try {
                result[`obj_${i}`] = JSON.stringify(value).slice(0, 200);
            } catch {
                result[`obj_${i}`] = "[unserializable]";
            }
        } else {
            result[`arg_${i}`] = String(value).slice(0, 200);
        }
    }
    return result;
}

/**
 * Create a namespaced logger for a specific module/category.
 */
export function createLogger(namespace: string) {
    const logFn = (
        level: "debug" | "info" | "warning" | "error",
        message: string,
        ...data: unknown[]
    ) => {
        // Evaluate lazy functions once
        const evaluatedData = evaluateArgs(data);
        const _sanitizedData =
            evaluatedData.length > 0
                ? sanitizeLogData(evaluatedData)
                : undefined;

        // Print to console (with evaluated data)
        const prefix = `[${level.toUpperCase()}] [${namespace}]`;
        const args = [prefix, message, ...evaluatedData];
        if (level === "error") {
            console.error(...args);
        } else if (level === "warning") {
            console.warn(...args);
        } else {
            console.log(...args);
        }
    };

    return {
        debug: (message: string, ...data: unknown[]) =>
            logFn("debug", message, ...data),
        info: (message: string, ...data: unknown[]) =>
            logFn("info", message, ...data),
        warn: (message: string, ...data: unknown[]) =>
            logFn("warning", message, ...data),
        error: (message: string, ...data: unknown[]) =>
            logFn("error", message, ...data),
    };
}

if (typeof browser !== "undefined" && browser.storage) {
    try {
        if (!browser.runtime?.id) {
            // No runtime ID (e.g., invalidated content script context)
        } else {
            browser.storage.local
                .get("enable_logs")
                .then((res) => {
                    isEnabled = !!res.enable_logs;
                })
                .catch(() => {});

            browser.storage.onChanged.addListener((changes, areaName) => {
                if (!browser.runtime?.id) return;
                if (areaName === "local" && changes.enable_logs) {
                    isEnabled = Boolean(changes.enable_logs.newValue);
                }
            });
        }
    } catch {
        // Ignore storage access errors
    }

    Object.defineProperty(globalThis, "enable_logs", {
        get: () => isEnabled,
        set: (value: boolean) => {
            isEnabled = value;
            if (typeof browser !== "undefined" && browser.storage) {
                browser.storage.local
                    .set({ enable_logs: value })
                    .catch(() => {});
            }
            console.log(
                `%c[AniKehai] Developer logging ${value ? "ENABLED" : "DISABLED"}`,
                "color: #22d3ee; font-weight: bold;",
            );
        },
        configurable: true,
    });
}

// Backward-compatible global logger

function createDefaultLogFn(level: "debug" | "info" | "warning" | "error") {
    return (...args: unknown[]) => {
        if (level === "error" && !isEnabled) {
            // Still report errors even when logging is disabled
        } else if (!isEnabled) {
            return;
        }

        // Evaluate lazy functions once
        const evaluatedArgs = evaluateArgs(args);
        const message = evaluatedArgs.join(" ");
        const _sanitizedData =
            evaluatedArgs.length > 0
                ? sanitizeLogData(evaluatedArgs)
                : undefined;

        // Print to console (with evaluated args)
        const prefix = `[${level.toUpperCase()}] [${currentEntrypoint}]`;
        const consoleArgs = [prefix, message, ...evaluatedArgs];
        if (level === "error") {
            console.error(...consoleArgs);
        } else if (level === "warning") {
            console.warn(...consoleArgs);
        } else {
            console.log(...consoleArgs);
        }
    };
}

export const logger = {
    get isEnabled() {
        return isEnabled;
    },
    log: createDefaultLogFn("info"),
    warn: createDefaultLogFn("warning"),
    error: createDefaultLogFn("error"),
    // Expose the new namespaced logger factory
    create: createLogger,
    // Set entrypoint for logging context
    setEntrypoint: (entrypoint: string) => {
        currentEntrypoint = entrypoint;
    },
};
```

### `src/shared/version.ts`

```typescript
export function getExtensionVersion(): string {
    try {
        const manifest = browser.runtime.getManifest() as {
            version: string;
            version_name?: string;
        };
        return manifest.version_name ?? manifest.version;
    } catch {
        return "";
    }
}
```

### `src/shared/api/types.ts`

```typescript
/**
 * API Request/Response Types
 * Matches the Cloudflare Workers API at https://api.anikehai.workers.dev
 */

// Auth
export interface AuthDiscordRequest {
    accessToken: string;
}

export interface AuthDiscordResponse {
    token: string;
    user: {
        discordId: string;
        username: string;
        globalName: string | null;
        avatarUrl: string | null;
        leaderboardOptIn: boolean;
        isGuildMember: boolean;
    };
}

// Watch Time
export interface WatchTimeSyncRequest {
    deltaSeconds: number; // 1-180
    site: string;
}

export interface WatchTimeSyncResponse {
    accepted: boolean;
    addedSeconds: number;
    reason?: "opted_out";
}

// Leaderboard
export type LeaderboardPeriod = "daily" | "weekly" | "monthly" | "all_time";

export interface LeaderboardQueryParams {
    period?: LeaderboardPeriod;
    periodKey?: string;
    limit?: number; // 1-20
}

export interface LeaderboardEntry {
    discordId: string;
    username: string;
    globalName: string | null;
    avatarHash: string | null;
    watchSeconds: number;
    rank: number;
}

export interface LeaderboardResponse {
    period: LeaderboardPeriod;
    periodKey: string;
    entries: LeaderboardEntry[];
}

// User Preferences
export interface UserPreferencesRequest {
    leaderboardOptIn: boolean;
}

export interface UserPreferencesResponse {
    leaderboardOptIn: boolean;
}

// User Stats
export interface UserPeriodStat {
    periodKey: string;
    watchSeconds: number;
    rank: number | null;
}

export interface UserStatsResponse {
    isGuildMember: boolean;
    leaderboardOptIn: boolean;
    inviteUrl: string | null;
    stats: {
        daily: UserPeriodStat;
        weekly: UserPeriodStat;
        monthly: UserPeriodStat;
        allTime: UserPeriodStat;
    };
    user: {
        discordId: string;
        username: string;
        globalName: string | null;
        avatarUrl: string | null;
    };
}

// Analytics / Telemetry
export interface AnalyticsPingRequest {
    installId: string; // UUID
    browser?: string;
    extensionVersion?: string;
    os?: string;
    site?: string;
}

// Changelogs
export interface ChangelogEntry {
    id: number;
    version: string;
    title: string;
    publishedAt: string; // ISO datetime
    changes: {
        added: string[];
        fixed: string[];
        improved: string[];
    };
}

export interface ChangelogsQueryParams {
    limit?: number; // 1-50
}

// Public Stats
export interface PublicStatsResponse {
    dailyActiveUsers: number;
    weeklyActiveUsers: number;
}

// Error Response
export interface ApiErrorResponse {
    error: {
        code: string;
        message: string;
    };
}
```

### `src/shared/api/index.ts`

```typescript
export { ApiError, apiClient, safeApiCall } from "./client";
export * from "./types";
```

### `src/shared/api/client.ts`

```typescript
/**
 * Typed API Client for AniKehai Backend
 * Target: https://api.anikehai.workers.dev
 * Offline-resilient: core Discord RP works 100% if unset/unreachable
 */

import type {
    AnalyticsPingRequest,
    ApiErrorResponse,
    AuthDiscordRequest,
    AuthDiscordResponse,
    ChangelogEntry,
    ChangelogsQueryParams,
    LeaderboardQueryParams,
    LeaderboardResponse,
    PublicStatsResponse,
    UserPreferencesRequest,
    UserPreferencesResponse,
    UserStatsResponse,
    WatchTimeSyncRequest,
    WatchTimeSyncResponse,
} from "./types";

// Base URL from build-time env var with fallback
const DEFAULT_API_BASE = "https://api.anikehai.workers.dev";
const API_BASE =
    (import.meta.env.WXT_API_BASE_URL as string | undefined) ??
    DEFAULT_API_BASE;

export class ApiError extends Error {
    readonly status: number;
    readonly code: string;

    constructor(status: number, code: string, message: string) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
    }

    static fromResponse(status: number, data: unknown): ApiError {
        const err = data as Partial<ApiErrorResponse> | null;
        return new ApiError(
            status,
            err?.error?.code ?? "API_ERROR",
            err?.error?.message ?? "Unknown error",
        );
    }

    static networkError(message: string): ApiError {
        return new ApiError(0, "NETWORK_ERROR", message);
    }

    isAuthError(): boolean {
        return this.status === 401 || this.status === 403;
    }

    isRateLimited(): boolean {
        return this.status === 429;
    }

    isServerError(): boolean {
        return this.status >= 500;
    }

    isNetworkError(): boolean {
        return this.status === 0;
    }
}

interface RequestOptions extends RequestInit {
    timeoutMs?: number;
}

class ApiClient {
    private baseUrl: string;
    private jwt: string | null = null;

    constructor(baseUrl: string = API_BASE) {
        this.baseUrl = baseUrl;
    }

    setToken(token: string | null): void {
        this.jwt = token;
    }

    getToken(): string | null {
        return this.jwt;
    }

    hasToken(): boolean {
        return this.jwt !== null;
    }

    private buildHeaders(init?: RequestInit): Headers {
        const headers = new Headers(init?.headers);
        headers.set("Content-Type", "application/json");
        if (this.jwt) {
            headers.set("Authorization", `Bearer ${this.jwt}`);
        }
        return headers;
    }

    private async request<T>(path: string, init?: RequestOptions): Promise<T> {
        const { timeoutMs = 10_000, ...fetchInit } = init ?? {};
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

        try {
            const res = await fetch(`${this.baseUrl}${path}`, {
                ...fetchInit,
                headers: this.buildHeaders(fetchInit),
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            if (!res.ok) {
                let errorData: unknown;
                try {
                    errorData = await res.json();
                } catch {
                    errorData = null;
                }
                throw ApiError.fromResponse(res.status, errorData);
            }

            // Handle 204 No Content
            if (res.status === 204) {
                return undefined as T;
            }

            return (await res.json()) as T;
        } catch (e) {
            clearTimeout(timeoutId);
            if (e instanceof ApiError) {
                throw e;
            }
            if (e instanceof DOMException && e.name === "AbortError") {
                throw ApiError.networkError("Request timeout");
            }
            throw ApiError.networkError(
                e instanceof Error ? e.message : "Failed to fetch",
            );
        }
    }

    // ========== Auth ==========

    async authDiscord(
        request: AuthDiscordRequest,
    ): Promise<AuthDiscordResponse> {
        return this.request<AuthDiscordResponse>("/v1/auth/discord", {
            method: "POST",
            body: JSON.stringify(request),
        });
    }

    // ========== Watch Time ==========

    async syncWatchTime(
        request: WatchTimeSyncRequest,
    ): Promise<WatchTimeSyncResponse> {
        return this.request<WatchTimeSyncResponse>("/v1/watch-time/sync", {
            method: "POST",
            body: JSON.stringify(request),
        });
    }

    // ========== Leaderboard ==========

    async getLeaderboard(
        params: LeaderboardQueryParams = {},
    ): Promise<LeaderboardResponse> {
        const searchParams = new URLSearchParams();
        if (params.period) searchParams.set("period", params.period);
        if (params.periodKey) searchParams.set("periodKey", params.periodKey);
        if (params.limit) searchParams.set("limit", String(params.limit));

        const query = searchParams.toString();
        return this.request<LeaderboardResponse>(
            `/v1/leaderboard${query ? `?${query}` : ""}`,
        );
    }

    // ========== User Preferences ==========

    async updatePreferences(
        request: UserPreferencesRequest,
    ): Promise<UserPreferencesResponse> {
        return this.request<UserPreferencesResponse>(
            "/v1/users/me/preferences",
            {
                method: "PATCH",
                body: JSON.stringify(request),
            },
        );
    }

    // ========== User Stats ==========

    async getUserStats(): Promise<UserStatsResponse> {
        return this.request<UserStatsResponse>("/v1/users/me/stats");
    }

    // ========== Analytics / Telemetry ==========

    async sendAnalyticsPing(request: AnalyticsPingRequest): Promise<void> {
        await this.request<void>("/v1/analytics/ping", {
            method: "POST",
            body: JSON.stringify(request),
        });
    }

    // ========== Changelogs ==========

    async getChangelogs(
        params: ChangelogsQueryParams = {},
    ): Promise<ChangelogEntry[]> {
        const searchParams = new URLSearchParams();
        if (params.limit) searchParams.set("limit", String(params.limit));

        const query = searchParams.toString();
        return this.request<ChangelogEntry[]>(
            `/v1/changelogs${query ? `?${query}` : ""}`,
        );
    }

    // ========== Public Stats ==========

    async getPublicStats(): Promise<PublicStatsResponse> {
        return this.request<PublicStatsResponse>("/v1/stats");
    }
}

// Singleton instance
export const apiClient = new ApiClient();

// Helper for offline-resilient calls
export async function safeApiCall<T>(
    fn: () => Promise<T>,
    fallback: T | null = null,
): Promise<T | null> {
    if (!API_BASE || API_BASE === DEFAULT_API_BASE) {
        // Allow calls even with default URL - only skip if explicitly empty
    }
    try {
        return await fn();
    } catch (e) {
        if (e instanceof ApiError) {
            // Log but don't throw - core functionality must work offline
            console.warn("[api] Call failed:", e.code, e.message);
        } else {
            console.warn("[api] Unexpected error:", e);
        }
        return fallback;
    }
}
```

### `src/shared/types.ts`

```typescript
export type TabId = number & { __brand: "TabId" };

export interface StoppedState {
    type: "STOPPED";
}

export interface ActiveState {
    type: "WATCHING" | "PAUSED";
    title: string;
    episode: string;
    episodeName?: string;
    coverUrl: string;
    currentMs: number;
    durationMs: number;
    activityName?: string;
}

export type PlaybackState = StoppedState | ActiveState;

export interface AnimeMetadata {
    title: string | null | undefined;
    episode: string | null | undefined;
    episodeName?: string | null | undefined;
    coverUrl: string | null | undefined;
}

export interface ProgressStats {
    currentMs: number | null | undefined;
    durationMs: number | null | undefined;
    isPaused: boolean | null | undefined;
}

export interface AnimeSite {
    domains: string[];
    iframe_src: string[];
    getAnimeMetadata: () => AnimeMetadata;
    getProgressStats: () => ProgressStats;
    displayName?: string;
}

export interface AnimeState {
    title: string;
    episode: string;
    episodeName?: string;
    coverUrl: string;
    isPaused: boolean;
    currentMs: number;
    durationMs: number;
    /** Whether Discord should receive timestamps (progress bar). Defaults to true. */
    showProgress?: boolean;
    activityName?: string;
    siteKey?: string;
    siteName?: string;
    pageUrl?: string;
    updatedAt?: number;
}

export type ViewName = "home" | "presence" | "sites" | "account";

export type RuntimeMessage =
    | { type: "GET_STATUS" }
    | { type: "LOGIN_DISCORD" }
    | { type: "LOGOUT_DISCORD" }
    | { type: "SET_ACTIVITY_ENABLED"; enabled: boolean }
    | { type: "SET_PRIVACY_ENABLED"; enabled: boolean }
    | { type: "SET_RESET_ACTIVITY_TIMEOUT"; value: number }
    | { type: "SET_CHECK_ACTIVITY_INTERVAL"; value: number }
    | { type: "STOPPED" }
    | { type: "FETCH_ANILIST"; anilistId: number }
    | { type: "FETCH_ANILIST_BY_TITLE"; title: string }
    | { type: "FETCH_DISCORD_USER" }
    | { type: "REINJECT_CONTENT_SCRIPTS" }
    | {
          type: "INFO_UPDATE";
          siteKey: string;
          metadata: AnimeMetadata;
          pageUrl: string;
      }
    | {
          type: "TIME_UPDATE";
          siteKey: string;
          progress: ProgressStats;
      };

export interface StatusResponse {
    hasToken: boolean;
    isGatewayReady: boolean;
    activityEnabled?: boolean;
    privacyEnabled?: boolean;
    authError?: string | null;
    currentAnime: AnimeState | null;
    resetActivityTimeout?: number;
    checkActivityInterval?: number;
}

export interface LoginResponse {
    status: "token" | "pending" | "failed";
    error?: string;
}

export interface SimpleResponse {
    success: boolean;
}

export interface DiscordUser {
    id: string;
    username: string;
    global_name?: string | null;
    avatar?: string | null;
    discriminator: string;
    public_flags?: number;
    flags?: number;
    banner?: string | null;
    accent_color?: number | null;
    locale?: string;
    mfa_enabled?: boolean;
    premium_type?: number;
}

export interface UserPeriodStat {
    periodKey: string;
    watchSeconds: number;
    rank: number | null;
}

export interface UserStatsStorageData {
    isGuildMember: boolean;
    leaderboardOptIn: boolean;
    inviteUrl: string | null;
    stats: {
        daily: UserPeriodStat;
        weekly: UserPeriodStat;
        monthly: UserPeriodStat;
        allTime: UserPeriodStat;
    };
    user: {
        discordId: string;
        username: string;
        globalName: string | null;
        avatarUrl: string | null;
    };
    fetchedAt: number;
}
```

### `src/domains/discord/index.ts`

```typescript
export { getAppAssetId, getLargeImageKey } from "./assets";
export {
    clearCachedDiscordUser,
    fetchDiscordUser,
    getAvatarUrl,
    getBannerUrl,
    getCachedDiscordUser,
    getDisplayName,
    loginWithDiscord,
    processLocalhostRedirect,
    refreshDiscordToken,
    refreshDiscordUserOnStartup,
    setCachedDiscordUser,
} from "./auth";
export { DiscordGateway } from "./gateway";
```

### `src/domains/discord/assets.ts`

```typescript
import { APPLICATION_ID } from "@/shared/constants";
import { logger } from "@/shared/logger";

async function registerExternalAsset(url: string): Promise<string | null> {
    const storage = await browser.storage.local.get("discord_token");
    const token =
        typeof storage.discord_token === "string"
            ? storage.discord_token
            : null;

    if (!token) return null;

    const res = await fetch(
        `https://discord.com/api/v10/applications/${APPLICATION_ID}/external-assets`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ urls: [url] }),
        },
    );

    if (!res.ok) {
        logger.error("[ExternalAssets] failed:", res.status, await res.text());
        return null;
    }

    const data = await res.json();
    const path = data?.[0]?.external_asset_path;
    return path ? `mp:${path}` : null;
}

const assetCache = new Map<string, string>();

export async function getLargeImageKey(
    coverUrl: string,
): Promise<string | undefined> {
    const cached = assetCache.get(coverUrl);
    if (cached) return cached;

    const key = await registerExternalAsset(coverUrl);
    if (key) {
        assetCache.set(coverUrl, key);
        return key;
    }

    return getAppAssetId("default_cover");
}

let appAssetIds: Map<string, string> | null = null;

export async function getAppAssetId(name: string): Promise<string | undefined> {
    if (!appAssetIds) {
        try {
            const res = await fetch(
                `https://discord.com/api/v10/oauth2/applications/${APPLICATION_ID}/assets`,
            );
            if (!res.ok) {
                logger.error(
                    "[Assets] list failed:",
                    res.status,
                    await res.text(),
                );
                return undefined;
            }
            const list: { id: string; name: string }[] = await res.json();
            appAssetIds = new Map(list.map((a) => [a.name, a.id]));
        } catch (e) {
            logger.error("[Assets] list error:", e);
            return undefined;
        }
    }
    return appAssetIds.get(name);
}
```

### `src/domains/discord/gateway.ts`

```typescript
import { APPLICATION_ID } from "@/shared/constants";
import { logger } from "@/shared/logger";
import {
    MAX_EPISODE_LENGTH,
    MAX_EPISODE_NAME_LENGTH,
    MAX_STATE_LENGTH,
    MAX_TITLE_LENGTH,
    sanitizeCoverUrl,
    sanitizeString,
} from "@/shared/sanitize";
import type { PlaybackState } from "@/shared/types";
import { getAppAssetId, getLargeImageKey } from "./assets";
import { refreshDiscordToken } from "./auth";

type ActivityPayload = PlaybackState & {
    title: string;
    episode: string;
    episodeName?: string;
    coverUrl: string;
    currentMs: number;
    durationMs: number;
    isPaused: boolean;
    showProgress?: boolean;
    activityName?: string;
};

type ReadyChangeCallback = (ready: boolean) => void;

export class DiscordGateway {
    private ws: WebSocket | null = null;
    private token: string | null = null;
    private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
    private isReady = false;
    private isManualDisconnect = false;
    private reconnectAttempts = 0;
    private lastSentPresenceJson: string | null = null;
    private presenceQueue: Promise<void> = Promise.resolve();
    private seq: number | null = null;
    private cachedActivity: ActivityPayload | null = null;
    private onReadyChange: ReadyChangeCallback | null = null;
    private hadTimestamps = false;

    async connect() {
        this.isManualDisconnect = false;
        this.lastSentPresenceJson = null;
        this.presenceQueue = Promise.resolve();
        this.seq = null;
        this.hadTimestamps = false;

        const storage = await browser.storage.local.get([
            "discord_token",
            "discord_token_expires_at",
        ]);

        let token =
            typeof storage.discord_token === "string"
                ? storage.discord_token
                : null;
        const expiresAt = storage.discord_token_expires_at as
            | number
            | undefined;

        const expiringSoon = !!expiresAt && Date.now() >= expiresAt - 300000;
        if (!token || expiringSoon) {
            token = await refreshDiscordToken();
        }

        this.token = token;

        if (!this.token) {
            logger.error("[Gateway] No token found in storage.");
            return;
        }

        if (
            this.ws &&
            (this.ws.readyState === WebSocket.OPEN ||
                this.ws.readyState === WebSocket.CONNECTING)
        ) {
            logger.log("[Gateway] Already connected or connecting.");
            return;
        }

        const currentWs = new WebSocket(
            "wss://gateway.discord.gg/?v=10&encoding=json",
        );
        this.ws = currentWs;

        currentWs.onopen = () => {
            if (this.ws !== currentWs) return;
            logger.log("[Gateway] Connected to WebSocket");
        };

        currentWs.onmessage = (event) => {
            if (this.ws !== currentWs) return;
            const payload = JSON.parse(event.data);
            const { op, t, d, s } = payload;

            if (s !== undefined && s !== null) {
                this.seq = s;
            }

            if (op === 10) {
                const interval = d.heartbeat_interval;
                this.startHeartbeat(interval);
                this.identify();
            }

            if (op === 11) {
                logger.log("[Gateway] Heartbeat ACK received");
            }

            if (op === 7) {
                logger.warn("[Gateway] Server requested reconnect (op 7)");
                this.disconnect();
                this.connect();
                return;
            }

            if (op === 0 && t === "READY") {
                this.isReady = true;
                this.reconnectAttempts = 0;
                logger.log("[Gateway] Ready and authenticated!");
                this.onReadyChange?.(true);

                if (this.cachedActivity) {
                    this.setActivity(this.cachedActivity);
                }
            }

            if (op === 9) {
                logger.error("[Gateway] Session Invalidated. Clearing token.");
                this.disconnect();
                browser.storage.local.remove("discord_token");
            }
        };

        currentWs.onclose = async (event: CloseEvent) => {
            if (this.ws !== currentWs) return;
            const wasReady = this.isReady;
            this.isReady = false;
            this.stopHeartbeat();
            if (wasReady) {
                this.onReadyChange?.(false);
            }

            if (event.code === 4004) {
                logger.warn(
                    "[Gateway] Token expired (4004). Attempting refresh.",
                );
                const newToken = await refreshDiscordToken();
                if (newToken) {
                    this.connect();
                } else {
                    logger.error(
                        "[Gateway] Refresh failed. Clearing access token.",
                    );
                    browser.storage.local.remove("discord_token");
                }
                return;
            }

            if (!this.isManualDisconnect) {
                const backoff = Math.min(
                    1000 * 2 ** this.reconnectAttempts,
                    30000,
                );
                this.reconnectAttempts++;
                logger.warn(`[Gateway] Reconnecting in ${backoff / 1000}s...`);
                setTimeout(() => this.connect(), backoff);
            }
        };
    }

    private startHeartbeat(interval: number) {
        this.stopHeartbeat();
        this.heartbeatInterval = setInterval(() => {
            if (this.ws?.readyState === WebSocket.OPEN) {
                this.ws.send(JSON.stringify({ op: 1, d: this.seq }));
            }
        }, interval);
    }

    private stopHeartbeat() {
        if (this.heartbeatInterval) {
            clearInterval(this.heartbeatInterval);
            this.heartbeatInterval = null;
        }
    }

    private identify() {
        const userAgent = navigator.userAgent.toLowerCase();
        let currentOs = "windows";
        if (userAgent.includes("android")) currentOs = "android";
        else if (userAgent.includes("iphone") || userAgent.includes("ipad"))
            currentOs = "ios";
        else if (userAgent.includes("mac")) currentOs = "macos";
        else if (userAgent.includes("linux")) currentOs = "linux";

        this.ws?.send(
            JSON.stringify({
                op: 2,
                d: {
                    token: `Bearer ${this.token}`,
                    properties: {
                        $os: currentOs,
                        $browser: import.meta.env.BROWSER || "chrome",
                        $device: "pc",
                    },
                },
            }),
        );
    }

    public setActivity(state: ActivityPayload): Promise<void> {
        this.cachedActivity = state;
        const next = this.presenceQueue.then(() =>
            this.processSetActivity(state),
        );
        this.presenceQueue = next.catch(() => {});
        return next;
    }

    private async processSetActivity(state: ActivityPayload) {
        if (!this.isReady || !this.ws) return;

        const isStopped = state.type === "STOPPED";

        const title = sanitizeString(state.title, MAX_TITLE_LENGTH);
        const episode = sanitizeString(state.episode, MAX_EPISODE_LENGTH);
        const episodeName = sanitizeString(
            state.episodeName,
            MAX_EPISODE_NAME_LENGTH,
        );
        const coverUrl = sanitizeCoverUrl(state.coverUrl);

        const activityName =
            sanitizeString(state.activityName, MAX_TITLE_LENGTH) || "Anime";

        let largeImage: string | undefined;
        let smallImage: string | undefined;

        if (!isStopped) {
            largeImage = coverUrl
                ? await getLargeImageKey(coverUrl)
                : await getAppAssetId("default_cover");

            smallImage = await getAppAssetId(state.isPaused ? "pause" : "play");

            if (!this.isReady || !this.ws) return;
        }

        let timestamps: { start?: number; end?: number } | undefined;
        if (
            !isStopped &&
            !state.isPaused &&
            state.showProgress !== false &&
            state.currentMs > 0 &&
            state.durationMs > 0
        ) {
            const start = Math.floor(Date.now() - state.currentMs);
            const end = Math.floor(start + state.durationMs);
            timestamps = { start, end };
        }

        const presenceState = (
            episode + (episodeName ? `: ${episodeName}` : "")
        ).slice(0, MAX_STATE_LENGTH);

        const activity: Record<string, unknown> = {
            name: activityName,
            type: 3,
            application_id: APPLICATION_ID,
            details: title,
            state: presenceState,
            timestamps,
            assets: {
                large_image: largeImage,
                large_text: title,
                small_image: smallImage,
                small_text: state.isPaused ? "paused" : "playing",
            },
        };

        const payload = {
            op: 3,
            d: {
                since: null,
                activities: isStopped ? [] : [activity],
                status: "online",
                afk: false,
            },
        };

        const serializedPayload = JSON.stringify(payload);
        if (this.lastSentPresenceJson === serializedPayload) {
            logger.log(
                "[Gateway] Detected duplicate payload! Skipping update.",
            );
            return;
        }

        // If we previously had timestamps and now we don't (and not stopped),
        // send a clear payload first so Discord tears down the progress bar timer.
        if (
            !isStopped &&
            this.hadTimestamps &&
            timestamps === undefined &&
            this.ws.readyState === WebSocket.OPEN
        ) {
            const clearPayload = {
                op: 3,
                d: {
                    since: null,
                    activities: [],
                    status: "online",
                    afk: false,
                },
            };
            this.ws.send(JSON.stringify(clearPayload));
            logger.log("[Gateway] Sent clear payload to remove timestamps");
        }

        this.lastSentPresenceJson = serializedPayload;
        this.hadTimestamps = !isStopped && timestamps !== undefined;

        logger.log("[Gateway] Sending presence payload:", () =>
            JSON.stringify(payload, null, 2),
        );
        this.ws.send(serializedPayload);
    }

    public disconnect() {
        this.isManualDisconnect = true;
        const wasReady = this.isReady;
        this.isReady = false;
        this.stopHeartbeat();
        this.lastSentPresenceJson = null;
        this.presenceQueue = Promise.resolve();
        this.hadTimestamps = false;
        this.ws?.close();
        this.ws = null;
        if (wasReady) {
            this.onReadyChange?.(false);
        }
    }

    public isConnected(): boolean {
        return this.isReady;
    }

    public setReadyChangeCallback(callback: ReadyChangeCallback | null): void {
        this.onReadyChange = callback;
    }
}
```

### `src/domains/discord/auth.ts`

```typescript
import { apiClient } from "@/shared/api";
import { APPLICATION_ID, MOBILE_REDIRECT_URI } from "@/shared/constants";
import { logger } from "@/shared/logger";
import { backendJwt } from "@/shared/storage";
import type { DiscordUser, LoginResponse } from "@/shared/types";

function base64Url(bytes: Uint8Array | ArrayBuffer) {
    return btoa(String.fromCharCode(...new Uint8Array(bytes)))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
}

function generateCodeVerifier() {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return base64Url(array);
}

function generateOAuthState() {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return base64Url(array);
}

async function generateCodeChallenge(verifier: string) {
    const encoder = new TextEncoder();
    const data = encoder.encode(verifier);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return base64Url(digest);
}

function buildAuthUrl(redirectUri: string, challenge: string, state: string) {
    const authUrl = new URL("https://discord.com/oauth2/authorize");
    authUrl.searchParams.set("client_id", APPLICATION_ID);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("redirect_uri", redirectUri);
    authUrl.searchParams.set("scope", "openid sdk.social_layer_presence");
    authUrl.searchParams.set("code_challenge", challenge);
    authUrl.searchParams.set("code_challenge_method", "S256");
    authUrl.searchParams.set("state", state);
    return authUrl.toString();
}

function validateRedirectUrl(
    urlStr: string,
    expectedOrigin: string,
    expectedPath: string,
): boolean {
    try {
        const url = new URL(urlStr);
        return url.origin === expectedOrigin && url.pathname === expectedPath;
    } catch {
        return false;
    }
}

export async function loginWithDiscord(): Promise<LoginResponse> {
    try {
        const verifier = generateCodeVerifier();
        const challenge = await generateCodeChallenge(verifier);
        const state = generateOAuthState();

        await browser.storage.local.set({
            oauth_verifier: verifier,
            oauth_state: state,
        });

        const hasLaunchWebAuthFlow =
            typeof browser?.identity?.getRedirectURL === "function" &&
            typeof browser?.identity?.launchWebAuthFlow === "function";

        if (hasLaunchWebAuthFlow) {
            const redirectUri = browser.identity.getRedirectURL();
            const authUrl = buildAuthUrl(redirectUri, challenge, state);

            const responseUrl = await browser.identity.launchWebAuthFlow({
                url: authUrl,
                interactive: true,
            });

            if (!responseUrl) throw new Error("No response url generated.");

            // Validate state, origin, and path
            const expectedOrigin = new URL(redirectUri).origin;
            const expectedPath = new URL(redirectUri).pathname;
            if (
                !validateRedirectUrl(responseUrl, expectedOrigin, expectedPath)
            ) {
                throw new Error("Invalid redirect URL origin or path");
            }
            const responseUrlObj = new URL(responseUrl);
            const returnedState = responseUrlObj.searchParams.get("state");
            if (returnedState !== state) {
                throw new Error("OAuth state mismatch");
            }

            const code = responseUrlObj.searchParams.get("code");
            if (!code) throw new Error("No authorization code returned.");

            const accessToken = await exchangeCodeForToken(
                code,
                redirectUri,
                verifier,
            );
            await browser.storage.local.remove([
                "oauth_verifier",
                "oauth_state",
            ]);

            // Exchange Discord access token for backend JWT
            await exchangeForBackendToken(accessToken);

            await fetchDiscordUser(true);

            return { status: "token" };
        }

        const authUrl = buildAuthUrl(MOBILE_REDIRECT_URI, challenge, state);
        await browser.tabs.create({ url: authUrl });

        return { status: "pending" };
    } catch (error) {
        logger.error("Auth Error:", error);
        await browser.storage.local.remove(["oauth_verifier", "oauth_state"]);
        return {
            status: "failed",
            error: error instanceof Error ? error.message : "Auth Error",
        };
    }
}

async function exchangeCodeForToken(
    code: string,
    redirectUri: string,
    verifier: string,
) {
    const body = new URLSearchParams({
        client_id: APPLICATION_ID,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        code_verifier: verifier,
    });

    const res = await fetch("https://discord.com/api/oauth2/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
    });

    const data = await res.json();
    if (data.access_token) {
        const expiresAt = Date.now() + data.expires_in * 1000;
        await browser.storage.local.set({
            discord_token: data.access_token,
            discord_refresh_token: data.refresh_token,
            discord_token_expires_at: expiresAt,
        });
        return data.access_token;
    }
    throw new Error("Failed to exchange code for token.");
}

const TOKEN_KEYS = [
    "discord_token",
    "discord_refresh_token",
    "discord_token_expires_at",
];

/**
 * Exchange Discord access token for backend JWT
 */
async function exchangeForBackendToken(accessToken: string): Promise<void> {
    try {
        const response = await apiClient.authDiscord({ accessToken });
        await backendJwt.setValue(response.token);
        apiClient.setToken(response.token);
        logger.log(
            "[auth] Backend JWT obtained, guild member:",
            response.user.isGuildMember,
        );
    } catch (e) {
        logger.error("[auth] Failed to exchange for backend token:", e);
        // Don't throw - core Discord RP should still work
    }
}

let inFlightRefresh: Promise<string | null> | null = null;

export function refreshDiscordToken(): Promise<string | null> {
    if (!inFlightRefresh) {
        inFlightRefresh = performRefresh().finally(() => {
            inFlightRefresh = null;
        });
    }
    return inFlightRefresh;
}

const USER_DATA_KEY = "discord_user_data";

export async function getCachedDiscordUser(): Promise<DiscordUser | null> {
    const storage = await browser.storage.local.get(USER_DATA_KEY);
    const userData = storage[USER_DATA_KEY];
    if (userData && typeof userData === "object") {
        return userData as DiscordUser;
    }
    return null;
}

export async function setCachedDiscordUser(user: DiscordUser): Promise<void> {
    await browser.storage.local.set({ [USER_DATA_KEY]: user });
}

export async function clearCachedDiscordUser(): Promise<void> {
    await browser.storage.local.remove(USER_DATA_KEY);
}

export async function fetchDiscordUser(
    forceRefresh = false,
): Promise<DiscordUser | null> {
    if (!forceRefresh) {
        const cached = await getCachedDiscordUser();
        if (cached) {
            return cached;
        }
    }

    const storage = await browser.storage.local.get("discord_token");
    const token = storage.discord_token;

    if (!token || typeof token !== "string") {
        logger.warn("No Discord token found for fetching user");
        return null;
    }

    try {
        const res = await fetch("https://discord.com/api/users/@me", {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!res.ok) {
            if (res.status === 401) {
                logger.warn("Discord token expired, attempting refresh");
                const newToken = await refreshDiscordToken();
                if (newToken) {
                    return fetchDiscordUser(true);
                }
            }
            logger.error(
                "Failed to fetch Discord user:",
                res.status,
                await res.text(),
            );
            return getCachedDiscordUser();
        }

        const userData = (await res.json()) as DiscordUser;
        await setCachedDiscordUser(userData);
        return userData;
    } catch (error) {
        logger.error("Fetch Discord User Error:", error);
        return getCachedDiscordUser();
    }
}

export async function refreshDiscordUserOnStartup(): Promise<void> {
    const storage = await browser.storage.local.get("discord_token");
    const token = storage.discord_token;

    if (!token || typeof token !== "string") {
        logger.log(
            "No Discord token in storage — skipping startup user refresh",
        );
        return;
    }

    try {
        const user = await fetchDiscordUser(true);
        if (user) {
            logger.log(
                "Discord user refreshed on startup:",
                user.username,
                `(${user.id})`,
            );
        }
    } catch (error) {
        logger.error("Startup Discord user refresh failed:", error);
    }
}

export function getAvatarUrl(user: DiscordUser, size = 256): string | null {
    if (!user.avatar) return null;
    const ext = user.avatar.startsWith("a_") ? "gif" : "png";
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=${size}`;
}

export function getBannerUrl(user: DiscordUser, size = 512): string | null {
    if (!user.banner) return null;
    const ext = user.banner.startsWith("a_") ? "gif" : "png";
    return `https://cdn.discordapp.com/banners/${user.id}/${user.banner}.${ext}?size=${size}`;
}

export function getDisplayName(user: DiscordUser): string {
    return user.global_name ?? user.username;
}

async function performRefresh(): Promise<string | null> {
    const storage = await browser.storage.local.get("discord_refresh_token");
    const refreshToken = storage.discord_refresh_token;
    if (typeof refreshToken !== "string" || !refreshToken) return null;

    const body = new URLSearchParams({
        client_id: APPLICATION_ID,
        grant_type: "refresh_token",
        refresh_token: refreshToken,
    });

    try {
        const res = await fetch("https://discord.com/api/oauth2/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: body.toString(),
        });
        const data = await res.json();

        if (data.access_token) {
            const expiresAt = Date.now() + data.expires_in * 1000;
            await browser.storage.local.set({
                discord_token: data.access_token,
                discord_refresh_token: data.refresh_token ?? refreshToken,
                discord_token_expires_at: expiresAt,
            });
            return data.access_token;
        }

        if (data.error === "invalid_grant") {
            logger.error(
                "Token Refresh: refresh token rejected. Clearing tokens.",
            );
            await browser.storage.local.remove(TOKEN_KEYS);
        } else {
            logger.error(
                "Token Refresh failed (tokens kept):",
                res.status,
                data,
            );
        }
        return null;
    } catch (error) {
        logger.error("Token Refresh Error:", error);
        return null;
    }
}

export async function processLocalhostRedirect(
    urlStr: string,
): Promise<{ success: boolean; token?: string; error?: string }> {
    try {
        const url = new URL(urlStr);

        const errorParam =
            url.searchParams.get("error_description") ||
            url.searchParams.get("error");
        if (errorParam) {
            await browser.storage.local.remove([
                "oauth_verifier",
                "oauth_state",
            ]);
            return {
                success: false,
                error: decodeURIComponent(errorParam.replace(/\+/g, " ")),
            };
        }

        // Validate state parameter
        const returnedState = url.searchParams.get("state");
        const storage = await browser.storage.local.get("oauth_state");
        const expectedState = storage.oauth_state as string;
        if (!expectedState || returnedState !== expectedState) {
            await browser.storage.local.remove([
                "oauth_verifier",
                "oauth_state",
            ]);
            return {
                success: false,
                error: "OAuth state mismatch. Please try logging in again.",
            };
        }

        const code = url.searchParams.get("code");
        if (!code) {
            await browser.storage.local.remove([
                "oauth_verifier",
                "oauth_state",
            ]);
            return {
                success: false,
                error: "No authorization code was returned.",
            };
        }

        const tokenStorage = await browser.storage.local.get("oauth_verifier");
        const verifier = tokenStorage.oauth_verifier as string;

        if (!verifier || typeof verifier !== "string") {
            await browser.storage.local.remove([
                "oauth_verifier",
                "oauth_state",
            ]);
            return {
                success: false,
                error: "Session verifier lost. Please try logging in again.",
            };
        }

        const accessToken = await exchangeCodeForToken(
            code,
            MOBILE_REDIRECT_URI,
            verifier,
        );
        await browser.storage.local.remove(["oauth_verifier", "oauth_state"]);

        // Exchange Discord access token for backend JWT
        await exchangeForBackendToken(accessToken);

        await fetchDiscordUser(true);

        return { success: true, token: accessToken };
    } catch (e) {
        logger.error("Mobile Exchange Error:", e);
        await browser.storage.local.remove(["oauth_verifier", "oauth_state"]);
        const message =
            e instanceof Error
                ? e.message
                : "Failed to exchange authorization code.";
        return { success: false, error: message };
    }
}
```

### `src/domains/anilist/index.ts`

```typescript
export {
    fetchAniListCoverByTitle,
    fetchAnilistCover,
} from "./api";
export { getCachedCover, setCachedCover } from "./cache";
export { fetchAniListCoverWithFallback, resolveCoverUrl } from "./fallback";
```

### `src/domains/anilist/fallback.ts`

```typescript
import { fetchAniListCoverByTitle } from "./api";
import { getCachedCover, setCachedCover } from "./cache";

export async function fetchAniListCoverWithFallback(
    title: string,
): Promise<string | null> {
    if (!title || title.trim() === "") return null;

    const cached = await getCachedCover(title);
    if (cached) return cached;

    const coverUrl = await fetchAniListCoverByTitle(title);
    if (coverUrl) {
        await setCachedCover(title, coverUrl);
        return coverUrl;
    }

    return null;
}

export async function resolveCoverUrl(
    siteCoverUrl: string | null | undefined,
    title: string | null | undefined,
): Promise<string | null> {
    if (siteCoverUrl && siteCoverUrl.trim() !== "") {
        return siteCoverUrl;
    }

    if (title && title.trim() !== "") {
        return fetchAniListCoverWithFallback(title);
    }

    return null;
}
```

### `src/domains/anilist/cache.ts`

```typescript
import { storage } from "wxt/utils/storage";

const CACHE_PREFIX = "anilist_cover:";

interface CachedCover {
    coverUrl: string;
    cachedAt: number;
}

export async function getCachedCover(title: string): Promise<string | null> {
    const key = `${CACHE_PREFIX}${normalizeTitle(title)}`;
    const item = storage.defineItem<CachedCover | null>(`local:${key}`, {
        fallback: null,
    });

    const cached = await item.getValue();
    if (!cached) return null;

    const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;
    if (Date.now() - cached.cachedAt > CACHE_TTL_MS) {
        await item.setValue(null);
        return null;
    }

    return cached.coverUrl;
}

export async function setCachedCover(
    title: string,
    coverUrl: string,
): Promise<void> {
    const key = `${CACHE_PREFIX}${normalizeTitle(title)}`;
    const item = storage.defineItem<CachedCover | null>(`local:${key}`, {
        fallback: null,
    });

    await item.setValue({
        coverUrl,
        cachedAt: Date.now(),
    });
}

function normalizeTitle(title: string): string {
    return title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "")
        .slice(0, 100);
}
```

### `src/domains/anilist/api.ts`

```typescript
import { logger } from "@/shared/logger";

const ANILIST_TIMEOUT_MS = 10_000;

export async function fetchAnilistCover(
    anilistId: number,
): Promise<string | null> {
    const query = `
        query ($id: Int) {
            Media (id: $id, type: ANIME) {
                coverImage {
                    extraLarge
                }
            }
        }
    `;

    try {
        const controller = new AbortController();
        const timeout = setTimeout(
            () => controller.abort(),
            ANILIST_TIMEOUT_MS,
        );

        const res = await fetch("https://graphql.anilist.co", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify({
                query,
                variables: { id: anilistId },
            }),
            signal: controller.signal,
        });

        clearTimeout(timeout);

        if (!res.ok) {
            logger.error("AniList API Error:", res.status, await res.text());
            return null;
        }

        const json = await res.json();
        return json.data?.Media?.coverImage?.extraLarge || null;
    } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
            logger.error("AniList API Error: request timed out");
        } else {
            logger.error("AniList API Error:", error);
        }
        return null;
    }
}

export async function fetchAniListCoverByTitle(
    animeTitle: string,
): Promise<string | null> {
    const query = `
        query ($search: String) {
            Media (search: $search, type: ANIME) {
                id
                coverImage {
                    large
                }
            }
        }
    `;

    try {
        const controller = new AbortController();
        const timeout = setTimeout(
            () => controller.abort(),
            ANILIST_TIMEOUT_MS,
        );

        const response = await fetch("https://graphql.anilist.co", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query, variables: { search: animeTitle } }),
            signal: controller.signal,
        });

        clearTimeout(timeout);

        if (!response.ok) {
            logger.error(
                "AniList API Error (by title):",
                response.status,
                await response.text(),
            );
            return null;
        }

        const data = await response.json();
        return data?.data?.Media?.coverImage?.large || null;
    } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
            logger.error("AniList API Error (by title): request timed out");
        } else {
            logger.error("AniList API Error (by title):", error);
        }
        return null;
    }
}
```

### `src/domains/customization/settings.ts`

```typescript
export {
    disabledSites,
    showEpisodeTitle,
    showProgressBar,
    titleAsActivityName,
} from "@/shared/storage";
```

### `src/domains/customization/index.ts`

```typescript
export {
    disabledSites,
    showEpisodeTitle,
    showProgressBar,
    titleAsActivityName,
} from "@/shared/storage";
```

### `src/domains/scraper/sites/anigum.ts`

```typescript
import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const anigumStrategy: AnimeSite = {
    domains: ["anigum.com", "anirose.site"],
    iframe_src: ["vidnest.fun", "megaplay.buzz", "bysewihe.com", "n1mwq.org"],

    getAnimeMetadata: () => {
        const titleElement = document.querySelector("h1.text-2xl, h1");
        const title = titleElement?.textContent?.trim();

        const imageElement = document.querySelector(
            "div.flex.gap-5.mt-2 > img",
        ) as HTMLImageElement;
        const coverUrl = imageElement?.src;

        const episodeCounter = document.querySelector(
            '[data-testid="nav-episode-counter"]',
        );
        let episode: string | null = null;

        if (episodeCounter?.textContent) {
            const match = episodeCounter.textContent.match(/^(\d+)/);
            if (match) {
                episode = `Episode ${match[1]}`;
            }
        }

        return {
            title: title ?? null,
            episode: episode ?? null,
            episodeName: null,
            coverUrl: coverUrl ?? null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default anigumStrategy;
```

### `src/domains/scraper/sites/animex.ts`

```typescript
import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const animexStrategy: AnimeSite = {
    domains: ["animex.one"],
    iframe_src: [
        "plyr.animex.one",
        "flixcloud.cc",
        "megaplay.buzz",
        "vidcloud.se",
    ],

    getAnimeMetadata: () => {
        const titleElement = document.querySelector(
            'a[href^="/anime/"] span.font-semibold.tracking-wide',
        );
        const title = titleElement?.textContent?.trim() ?? null;

        const watchingElement = document.querySelector(
            "span.truncate.text-sm.font-bold.text-white",
        );
        let episode: string | null = null;
        let episodeName: string | null = null;

        if (watchingElement?.textContent) {
            const parts = watchingElement.textContent.split(":");
            if (parts.length >= 2) {
                episode = parts[0]?.trim() ?? null;
                episodeName = parts.slice(1).join(":").trim();
            } else {
                episode = watchingElement.textContent.trim();
            }
        }

        if (!episode || !episodeName) {
            const activeEpisodeBlock = document.querySelector(
                "button[disabled] .line-clamp-1.font-bold",
            );
            if (activeEpisodeBlock?.textContent) {
                const match =
                    activeEpisodeBlock.textContent.match(/^(\d+)\.\s*(.+)/);
                if (match) {
                    episode = `Episode ${match[1]}`;
                    episodeName = match[2]?.trim() ?? null;
                }
            }
        }

        if (episodeName) {
            episodeName = episodeName
                .replace(/^Release:\s*\d{4}[-/]\d{2}[-/]\d{2}.*?-\s*/i, "")
                .trim();
        }

        const coverElement = document.querySelector(
            'img[alt$=" cover"]',
        ) as HTMLImageElement | null;
        const coverUrl = coverElement?.src ?? null;

        return {
            title,
            episode,
            episodeName:
                episodeName && episode !== episodeName ? episodeName : null,
            coverUrl,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default animexStrategy;
```

### `src/domains/scraper/sites/aniwatch.ts`

```typescript
import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const aniwatchStrategy: AnimeSite = {
    domains: ["aniwatch.cx"],
    iframe_src: ["vidnest.fun", "tryembed.us.cc", "megaplay.buzz"],

    getAnimeMetadata: () => {
        const titleElement = document.querySelector(
            ".mq-nowplaying__h .mq-flip",
        );
        const episodeElement = document.querySelector(
            ".mq-nowplaying__ep span[data-mq-now]",
        );
        const episodeNameElement = document.querySelector(
            ".mq-nowplaying__ep span[data-mq-now-name]",
        );
        const imageElement = document.querySelector(
            ".mq-showcard a.mq-showcard__art img",
        ) as HTMLImageElement;

        const title =
            titleElement?.getAttribute("data-mq-en") ||
            titleElement?.textContent?.trim();

        const episode = episodeElement?.textContent?.trim();

        let episodeName = episodeNameElement?.textContent?.trim();
        if (episodeName?.startsWith(":")) {
            episodeName = episodeName.replace(/^:\s*/, "").trim();
        }

        const coverUrl = imageElement?.src;

        return {
            title: title ?? null,
            episode: episode ?? null,
            episodeName: episodeName || null,
            coverUrl: coverUrl ?? null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default aniwatchStrategy;
```

### `src/domains/scraper/sites/aniwave.ts`

```typescript
import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const aniwaveStrategy: AnimeSite = {
    domains: ["aniwaves.ru"],
    iframe_src: ["play.echovideo.ru", "mfw09.org", "playmogo.com"],

    getAnimeMetadata: () => {
        const titleElement = document.querySelector("h1.title.d-title");
        const episodeElement = document.querySelector(".tip b");
        const episodeNameElement = document.querySelector(
            ".episodes.name ul.ep-range a.active .d-title",
        );
        const imageElement = document.querySelector(
            "#w-info .binfo .poster img",
        ) as HTMLImageElement;

        const title = titleElement?.textContent?.split("Episode")[0]?.trim();
        const episode = episodeElement?.textContent?.trim();
        const episodeName = episodeNameElement?.textContent?.trim();
        const coverUrl = imageElement?.src;

        return {
            title: title ?? null,
            episode: episode ?? null,
            episodeName:
                episodeName && episode !== episodeName ? episodeName : null,
            coverUrl: coverUrl ?? null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default aniwaveStrategy;
```

### `src/domains/scraper/sites/banime.ts`

```typescript
import { getStandardVideoStats, parseTimeText } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const banimeStrategy: AnimeSite = {
    domains: ["banime.top"],
    iframe_src: [],

    getAnimeMetadata: () => {
        const titleElement = document.querySelector(
            "h2.text-base.font-extrabold",
        );
        const title = titleElement?.textContent?.trim() ?? null;

        const episodeElement = document.querySelector(
            "h1 span.text-neutral-500",
        );
        let episode: string | null = null;

        if (episodeElement?.textContent) {
            const match =
                episodeElement.textContent.match(/Episode\s*(\d+)/i) ||
                episodeElement.textContent.match(/Ep\s*(\d+)/i);
            if (match) {
                episode = `Episode ${match[1]}`;
            }
        }

        let episodeName: string | null = null;
        const activeSidebarItem = document.querySelector(
            'button[aria-current="true"] span.truncate.text-sm.font-semibold',
        );
        if (activeSidebarItem?.textContent) {
            const match =
                activeSidebarItem.textContent.match(/^\d+\s*·\s*(.+)/);
            episodeName = match?.[1]
                ? match[1].trim()
                : activeSidebarItem.textContent.trim();
        }

        const imageElement = document.querySelector(
            'section[aria-label="About this series"] img',
        ) as HTMLImageElement | null;

        return {
            title,
            episode,
            episodeName:
                episodeName && episode !== episodeName ? episodeName : null,
            coverUrl: imageElement?.src ?? null,
        };
    },

    getProgressStats: () => {
        const timeContainer = document.querySelector(
            '.video-shell .font-mono.tabular-nums, .controls-on .font-mono.tabular-nums, [class*="video"] .font-mono.tabular-nums',
        );

        if (timeContainer?.textContent) {
            const timeMatch = timeContainer.textContent.match(
                /([\d:]+)\s*\/\s*([\d:]+)/,
            );

            if (timeMatch) {
                const currentMs = parseTimeText(timeMatch[1]);
                const durationMs = parseTimeText(timeMatch[2]);

                const playButton = document.querySelector(
                    'button[aria-label="Play"], button[title*="Play" i]',
                );
                const pauseButton = document.querySelector(
                    'button[aria-label="Pause"], button[title*="Pause" i]',
                );
                const isPaused = !!playButton && !pauseButton;

                if (durationMs > 0) {
                    return { currentMs, durationMs, isPaused };
                }
            }
        }

        const seekSlider = document.querySelector(
            '[role="slider"][aria-valuemax][aria-valuenow]',
        );
        if (seekSlider) {
            const durationSec = parseInt(
                seekSlider.getAttribute("aria-valuemax") || "0",
                10,
            );
            const currentSec = parseInt(
                seekSlider.getAttribute("aria-valuenow") || "0",
                10,
            );
            if (durationSec > 0) {
                const playButton = document.querySelector(
                    'button[aria-label="Play"], button[title*="Play" i]',
                );
                const pauseButton = document.querySelector(
                    'button[aria-label="Pause"], button[title*="Pause" i]',
                );
                const isPaused = !!playButton && !pauseButton;
                return {
                    currentMs: currentSec * 1000,
                    durationMs: durationSec * 1000,
                    isPaused,
                };
            }
        }

        const videoElement = document.querySelector("video");
        if (videoElement && Number.isFinite(videoElement.duration)) {
            const isPaused = videoElement.paused || videoElement.ended;
            return {
                currentMs: Math.floor(videoElement.currentTime * 1000),
                durationMs: Math.floor(videoElement.duration * 1000),
                isPaused,
            };
        }

        return getStandardVideoStats();
    },
};

export default banimeStrategy;
```

### `src/domains/scraper/sites/hianime.ts`

```typescript
import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const hianimeStrategy: AnimeSite = {
    domains: ["hianime.fm"],
    iframe_src: ["zokoanime.video", "megaplay.buzz"],

    getAnimeMetadata: () => {
        const titleElement = document.querySelector(
            ".anisc-detail .film-name a",
        );
        const episodeElement = document.querySelector(".server-notice b");
        const episodeNameElement = document.querySelector(
            ".ss-list a.active .ep-name, .ep-item.active .ep-name",
        );
        const imageElement = document.querySelector(
            ".anisc-poster .film-poster img",
        ) as HTMLImageElement;

        const title = titleElement?.textContent?.trim();
        const episode = episodeElement?.textContent?.trim();
        const episodeName = episodeNameElement?.textContent?.trim();
        const coverUrl = imageElement?.src;

        return {
            title: title ?? null,
            episode: episode ?? null,
            episodeName:
                episodeName && episode !== episodeName ? episodeName : null,
            coverUrl: coverUrl ?? null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default hianimeStrategy;
```

### `src/domains/scraper/sites/kaa.ts`

```typescript
import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const EP_PATH_REGEX = /\/ep-(\d+(?:\.\d+)?)/;
const TITLE_REGEX =
    /^KickAssAnime\s+-\s+(.+?)\s+-\s+Episode\s+(\d+(?:\.\d+)?)/i;

const CACHE_KEY = "kaa_metadata_cache";
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

interface CachedMetadata {
    title: string;
    episode: string;
    episodeName: string | null;
    coverUrl: string;
    timestamp: number;
}

function getCachedMetadata(): CachedMetadata | null {
    try {
        const cached = sessionStorage.getItem(CACHE_KEY);
        if (!cached) return null;
        const data: CachedMetadata = JSON.parse(cached);
        if (Date.now() - data.timestamp > CACHE_TTL) {
            sessionStorage.removeItem(CACHE_KEY);
            return null;
        }
        return data;
    } catch {
        return null;
    }
}

function setCachedMetadata(data: Omit<CachedMetadata, "timestamp">) {
    try {
        sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ ...data, timestamp: Date.now() }),
        );
    } catch {
        // Ignore storage errors
    }
}

function clearCachedMetadata() {
    try {
        sessionStorage.removeItem(CACHE_KEY);
    } catch {
        // Ignore storage errors
    }
}

function normalizeEpisode(episode: string): string {
    return episode.replace(/Episode\s+0*(\d+(?:\.\d+)?)/i, "Episode $1");
}

function isEpisodePage(): boolean {
    return EP_PATH_REGEX.test(window.location.pathname);
}

function extractTitle(): string | null {
    if (!isEpisodePage()) return null;

    let titleElement = document.querySelector(".v-card__title h1.text-h6");
    let title = titleElement?.textContent?.trim();

    if (!title) {
        titleElement = document.querySelector("h1.text-h6");
        title = titleElement?.textContent?.trim();
    }

    if (!title) {
        const titleMatch = document.title.trim().match(TITLE_REGEX);
        if (titleMatch?.[1]) title = titleMatch[1].trim();
    }

    return title ?? null;
}

function extractEpisode(): string | null {
    if (!isEpisodePage()) return null;

    const episodeElement = document.querySelector(
        ".v-card__title .text-overline",
    );
    let episode = episodeElement?.textContent?.trim();

    if (!episode) {
        const titleMatch = document.title.trim().match(TITLE_REGEX);
        if (titleMatch?.[2]) episode = `Episode ${titleMatch[2]}`;
    }

    if (!episode) {
        const pathMatch = window.location.pathname.match(EP_PATH_REGEX);
        if (pathMatch) episode = `Episode ${pathMatch[1]}`;
    }

    return episode ? normalizeEpisode(episode) : null;
}

function extractEpisodeName(): string | null {
    if (!isEpisodePage()) return null;

    const activePlayIcon = document.querySelector(
        ".episode-list-item .mdi-play",
    );
    if (activePlayIcon) {
        const activeEpisodeItem = activePlayIcon.closest(".episode-list-item");
        const name = activeEpisodeItem
            ?.querySelector(".v-list-item__title")
            ?.textContent?.trim();
        if (name) return name;
    }

    const activeItem = document.querySelector(
        ".episode-list-item.v-list-item--active",
    );
    if (activeItem) {
        return (
            activeItem
                .querySelector(".v-list-item__title")
                ?.textContent?.trim() ?? null
        );
    }

    return null;
}

function extractCoverUrl(): string | null {
    let coverDiv = document.querySelector(
        ".episode-list + .row .col-sm-2 .v-card--link .v-image__image--cover",
    ) as HTMLElement;

    if (!coverDiv) {
        coverDiv = document.querySelector(
            ".v-card--link .v-image__image--cover",
        ) as HTMLElement;
    }

    if (!coverDiv) {
        coverDiv = document.querySelector(
            ".v-image__image[style*='/image/poster/']",
        ) as HTMLElement;
    }

    if (!coverDiv) {
        coverDiv = document.querySelector(
            ".v-image__image--cover",
        ) as HTMLElement;
    }

    if (coverDiv?.style?.backgroundImage) {
        const match = coverDiv.style.backgroundImage.match(
            /url\(['"]?(https:\/\/[^'")]+)['"]?\)/,
        );
        if (match?.[1]) return match[1];
    }

    return null;
}

const kaaStrategy: AnimeSite = {
    domains: ["kaa.lt"],
    iframe_src: ["krussdomi.com"],

    getAnimeMetadata: () => {
        if (!isEpisodePage()) {
            return {
                title: null,
                episode: null,
                episodeName: undefined,
                coverUrl: null,
            };
        }

        const title = extractTitle();
        const episode = extractEpisode();
        const episodeName = extractEpisodeName();
        const coverUrl = extractCoverUrl();

        const cached = getCachedMetadata();

        const cachedTitleMatches = cached && title && cached.title === title;

        const finalTitle = title ?? (cachedTitleMatches ? cached.title : null);
        const finalEpisode =
            episode ?? (cachedTitleMatches ? cached.episode : null);
        const finalEpisodeName =
            episodeName ?? (cachedTitleMatches ? cached.episodeName : null);
        const finalCoverUrl =
            coverUrl ?? (cachedTitleMatches ? cached.coverUrl : null);

        if (title && episode) {
            if (!cachedTitleMatches && cached) {
                clearCachedMetadata();
            }
            setCachedMetadata({
                title,
                episode,
                episodeName,
                coverUrl: coverUrl ?? "",
            });
        }

        const result: ReturnType<typeof kaaStrategy.getAnimeMetadata> = {
            title: finalTitle,
            episode: finalEpisode,
            coverUrl: finalCoverUrl ?? null,
        };
        if (finalEpisodeName) result.episodeName = finalEpisodeName;

        return result;
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default kaaStrategy;
```

### `src/domains/scraper/sites/miruro-v2.ts`

```typescript
import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const miruroV2Strategy: AnimeSite = {
    domains: ["miruro.cx"],
    iframe_src: ["strm.cx", "megaplay.buzz"],

    getAnimeMetadata: () => {
        const titleElement = document.querySelector(".watch-anime-title");
        const episodeElement = document.querySelector(
            ".watch-now-row p span:first-child",
        );
        const episodeNameElement = document.querySelector(".watch-now-row h1");
        const imageElement = document.querySelector(
            ".watch-description img[data-cover-target]",
        ) as HTMLImageElement;

        const title = titleElement?.textContent?.trim();
        const episode = episodeElement?.textContent?.trim();
        const episodeName = episodeNameElement?.textContent?.trim();
        const coverUrl = imageElement?.src;

        return {
            title: title ?? null,
            episode: episode ?? null,
            episodeName:
                episodeName && episode !== episodeName ? episodeName : null,
            coverUrl: coverUrl ?? null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default miruroV2Strategy;
```

### `src/domains/scraper/sites/miruro.ts`

```typescript
import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const COVER_SELECTOR =
    'img[src*="anilistcdn/media/anime/cover"][alt]:not([alt=""])';
const EPISODE_LABEL_REGEX = /^Episode\s+(\S+)$/i;
const EPISODE_NUMBER_REGEX = /^\d+(\.\d+)?$/;

const getEpisodeInfo = (): { episode: string; name: string | null } | null => {
    for (const h1 of document.querySelectorAll("h1")) {
        const match = h1.nextElementSibling?.textContent
            ?.trim()
            .match(EPISODE_LABEL_REGEX);
        if (match) {
            return {
                episode: `Episode ${match[1]}`,
                name: h1.textContent?.trim() || null,
            };
        }
    }
    return null;
};

const miruroStrategy: AnimeSite = {
    domains: ["www.miruro.cx"],
    iframe_src: ["strm.cx", "megaplay.buzz"],

    getAnimeMetadata: () => {
        if (!window.location.pathname.startsWith("/watch/")) {
            return { title: null, episode: null, coverUrl: null };
        }

        const cover = document.querySelector<HTMLImageElement>(COVER_SELECTOR);
        const info = getEpisodeInfo();

        const epParam = new URLSearchParams(window.location.search).get("ep");
        const episode =
            info?.episode ??
            (epParam && EPISODE_NUMBER_REGEX.test(epParam)
                ? `Episode ${epParam}`
                : null);

        return {
            title: (cover?.alt ?? "").trim() || null,
            episode,
            episodeName: info?.name && info.name !== episode ? info.name : null,
            coverUrl: cover?.src || null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default miruroStrategy;
```

### `src/domains/scraper/sites/myanimex.ts`

```typescript
import { getStandardVideoStats } from "@/domains/scraper/parser";
import { logger } from "@/shared/logger";
import type { AnimeSite } from "@/shared/types";

const ACTIVE_EPISODE_BORDER = "229, 9, 20";

const getActiveEpisodeNumber = (): string | null => {
    try {
        const heading = Array.from(document.querySelectorAll("h2")).find(
            (h) => h.textContent?.trim() === "Episodes",
        );

        const buttons = heading?.nextElementSibling?.querySelectorAll("button");
        if (!buttons) return null;

        for (const button of buttons) {
            const isActive =
                button.style.borderColor.includes(ACTIVE_EPISODE_BORDER) ||
                window
                    .getComputedStyle(button)
                    .borderColor.includes(ACTIVE_EPISODE_BORDER);
            if (!isActive) continue;

            const text = button.textContent?.trim() ?? "";
            return text.match(/\d+(?:\.\d+)?/)?.[0] ?? null;
        }
    } catch (error) {
        logger.error("Animex: failed to parse active episode", error);
    }
    return null;
};

const getHeroCoverUrl = (): string | null => {
    for (const el of document.querySelectorAll<HTMLElement>(
        'div[style*="background-image"]',
    )) {
        const url = el.style.backgroundImage.match(
            /url\(["']?(https?:[^"')]+)["']?\)/,
        )?.[1];
        if (url) return url;
    }
    return null;
};

const findShadowVideo = (): HTMLVideoElement | null => {
    for (const el of document.querySelectorAll("*")) {
        const video = el.shadowRoot?.querySelector("video");
        if (video) return video;
    }
    return null;
};

const myanimexStrategy: AnimeSite = {
    domains: ["myanimex.com", "www.myanimex.com"],
    iframe_src: ["player.mediadelivery.net"],

    getAnimeMetadata: () => {
        const title = document.querySelector("h1")?.textContent?.trim();
        const episodeNumber = getActiveEpisodeNumber();

        return {
            title: title || null,
            episode: episodeNumber ? `Episode ${episodeNumber}` : null,
            episodeName: null,
            coverUrl: getHeroCoverUrl(),
        };
    },

    getProgressStats: () => {
        const stats = getStandardVideoStats();
        if (stats.durationMs > 0) return stats;

        const video = findShadowVideo();
        if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
            return stats;
        }

        const currentMs = Math.floor(video.currentTime * 1000);
        const durationMs = Math.floor(video.duration * 1000);
        return {
            currentMs,
            durationMs,
            isPaused: video.paused || video.ended,
        };
    },
};

export default myanimexStrategy;
```

### `src/domains/scraper/sites/reanime.ts`

```typescript
import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const TITLE_REGEX = /^(.+?)\s+-\s+Episode\s+(\S+)\s+\|\s+Re:ANIME$/i;

const reanimeStrategy: AnimeSite = {
    domains: ["reanime.bz", "reanime.cz", "reanime.wtf"],
    iframe_src: ["flixcloud.cc"],

    getAnimeMetadata: () => {
        if (!/\/watch\//.test(window.location.pathname)) {
            return { title: null, episode: null, coverUrl: null };
        }

        const match = document.title.trim().match(TITLE_REGEX);

        const epParam = new URLSearchParams(window.location.search).get("ep");
        const epFromUrl =
            epParam && /^\d+(\.\d+)?$/.test(epParam) ? epParam : null;

        const title = match?.[1]?.trim();
        const episodeNumber = match?.[2] ?? epFromUrl;

        const episode = episodeNumber ? `Episode ${episodeNumber}` : null;

        const episodeNameElement = document.querySelector<HTMLElement>(
            ".ep-collapse .ep-collapse-inner a.is-playing h3.ep-title",
        );
        const episodeName = episodeNameElement?.textContent
            ?.replace(/^\d+\.\s*/, "")
            ?.trim();

        const coverUrl = document
            .querySelector<HTMLMetaElement>('meta[property="og:image"]')
            ?.content?.trim();

        return {
            title: title || null,
            episode,
            episodeName: episodeName,
            coverUrl: coverUrl || null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default reanimeStrategy;
```

### `src/domains/scraper/sites/voiranime.ts`

```typescript
import { getStandardVideoStats } from "@/domains/scraper/parser";
import { logger } from "@/shared/logger";
import type { AnimeSite } from "@/shared/types";

function normalizeEpisode(episode: string): string {
    return episode.replace(/Episode\s+0*(\d+(?:\.\d+)?)/i, "Episode $1");
}

let cachedCoverUrl: string | null = null;
let currentTitle: string | null = null;
let isFetching = false;
let fetchFailed = false;
let retryCount = 0;
const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 5 * 1000;

function fetchCoverFromAniList(title: string): void {
    if (retryCount >= MAX_RETRIES) {
        fetchFailed = true;
        isFetching = false;
        return;
    }

    isFetching = true;

    browser.runtime
        .sendMessage({
            type: "FETCH_ANILIST_BY_TITLE",
            title: title,
        })
        .then((response: { coverUrl: string }) => {
            if (response?.coverUrl) {
                cachedCoverUrl = response.coverUrl;
                retryCount = 0;
                fetchFailed = false;
                logger.log(cachedCoverUrl, retryCount, fetchFailed);
            } else {
                scheduleRetry(title);
            }
        })
        .catch((error) => {
            logger.error("AniList:", error.message);
            scheduleRetry(title);
        })
        .finally(() => {
            isFetching = false;
        });
}

function scheduleRetry(title: string): void {
    retryCount++;
    const delay = RETRY_DELAY_MS * 2 ** (retryCount - 1);
    logger.log(
        `AniList fetch failed, retrying in ${delay}ms (attempt ${retryCount}/${MAX_RETRIES})`,
    );

    setTimeout(() => {
        if (!fetchFailed && title === currentTitle) {
            fetchCoverFromAniList(title);
        }
    }, delay);
}

const voiranimeStrategy: AnimeSite = {
    domains: ["voiranime.cx"],
    iframe_src: ["voembed.net", "mfw09.org", "voe.sx", "streamtape.com"],

    getAnimeMetadata: () => {
        const titleElement = document.querySelector(
            ".c-breadcrumb li:nth-last-child(2) a",
        );

        const select = document.querySelector(
            ".single-chapter-select",
        ) as HTMLSelectElement;
        const episodeElement = select?.options[select.selectedIndex];

        let coverUrl: string | null = null;

        const title =
            titleElement?.textContent?.trim().split("(VF)")[0]?.trim() ?? null;

        if (title && title !== currentTitle) {
            currentTitle = title;
            cachedCoverUrl = null;
            isFetching = false;
            fetchFailed = false;
            retryCount = 0;
        }

        if (!cachedCoverUrl && !isFetching && !fetchFailed && title) {
            fetchCoverFromAniList(title);
        }

        if (cachedCoverUrl) {
            coverUrl = cachedCoverUrl;
        }

        return {
            title,
            episode: episodeElement
                ? normalizeEpisode(
                      `Episode ${episodeElement?.textContent?.trim()}`,
                  )
                : null,
            coverUrl: coverUrl,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default voiranimeStrategy;
```

### `src/domains/scraper/sites/anikoto.ts`

```typescript
import { getStandardVideoStats } from "@/domains/scraper/parser";
import type { AnimeSite } from "@/shared/types";

const anikotoStrategy: AnimeSite = {
    domains: [
        "anikototv.bz",
        "anikototv.se",
        "anikoto.me",
        "anikoto.net",
        "anikoto.cz",
    ],
    iframe_src: ["vidtube.site", "megaplay.buzz", "viswish.live"],

    getAnimeMetadata: () => {
        const titleElement = document.querySelector("h1.title");
        const episodeElement = document.querySelector(".tip b");
        const episodeNameElement = document.querySelector(
            "#w-episodes .ep-range a.active .d-title",
        );
        const imageElement = document.querySelector(
            "#w-info .binfo .poster img",
        ) as HTMLImageElement;

        const title = titleElement?.textContent?.trim();
        const episode = episodeElement?.textContent?.trim();
        const episodeName = episodeNameElement?.textContent?.trim();
        const coverUrl = imageElement?.src;

        return {
            title: title ?? null,
            episode: episode ?? null,
            episodeName:
                episodeName && episode !== episodeName ? episodeName : null,
            coverUrl: coverUrl ?? null,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default anikotoStrategy;
```

### `src/domains/scraper/sites/animepahe.ts`

```typescript
import { getStandardVideoStats } from "@/domains/scraper/parser";
import { logger } from "@/shared/logger";
import type { AnimeSite } from "@/shared/types";

let cachedCoverUrl: string | null = null;
let currentAnilistId: number | null = null;
let isFetching = false;
let fetchFailed = false;

const animepaheStrategy: AnimeSite = {
    domains: ["animepahe.pw"],
    iframe_src: ["kwik.cx"],

    getAnimeMetadata: () => {
        const titleElement = document.querySelector(".theatre-info h1 a");
        const episodeElement = document.querySelector("#episodeMenu");
        const imageElement = document.querySelector(
            ".theatre-info .anime-poster img",
        ) as HTMLImageElement;

        const title = titleElement?.textContent?.trim();
        const episode = episodeElement?.textContent?.trim();
        let coverUrl = imageElement?.src;

        // animepahe's coverUrl sources are protected behind cloudlfare protection, so we are fetching coverUrls from anilist api
        const anilistIdElement = document.querySelector(
            'meta[name="anilist"]',
        ) as HTMLMetaElement;
        const anilistId = parseInt(anilistIdElement?.content, 10);

        if (anilistId && anilistId !== currentAnilistId) {
            currentAnilistId = anilistId;
            cachedCoverUrl = null;
            isFetching = false;
            fetchFailed = false;
        }

        if (!cachedCoverUrl && !isFetching && !fetchFailed && anilistId) {
            isFetching = true;

            browser.runtime
                .sendMessage({
                    type: "FETCH_ANILIST",
                    anilistId: anilistId,
                })
                .then((response: { coverUrl: string }) => {
                    if (response?.coverUrl) {
                        cachedCoverUrl = response.coverUrl;
                    } else {
                        fetchFailed = true;
                    }
                })
                .catch((error) => {
                    logger.error("Anilist:", error.message);
                    fetchFailed = true;
                })
                .finally(() => {
                    isFetching = false;
                });
        }

        if (cachedCoverUrl) {
            coverUrl = cachedCoverUrl;
        }

        return {
            title,
            episode,
            coverUrl,
        };
    },

    getProgressStats: () => getStandardVideoStats(),
};

export default animepaheStrategy;
```

### `src/domains/scraper/parser.ts`

```typescript
export function parseTimeText(timeStr: string | null | undefined): number {
    if (!timeStr) return 0;

    const cleanStr = timeStr.replace("-", "").trim();
    const parts = cleanStr.split(":").map(Number);

    if (parts.length === 2) {
        const [m = 0, s = 0] = parts;
        if (Number.isNaN(m) || Number.isNaN(s)) return 0;
        return (m * 60 + s) * 1000;
    } else if (parts.length === 3) {
        const [h = 0, m = 0, s = 0] = parts;
        if (Number.isNaN(h) || Number.isNaN(m) || Number.isNaN(s)) return 0;
        return (h * 3600 + m * 60 + s) * 1000;
    }
    return 0;
}

export function getStandardVideoStats() {
    let bestVideo: HTMLVideoElement | null = null;
    let maxArea = -1;

    for (const video of document.querySelectorAll("video")) {
        if (!video.paused && !video.ended && Number.isFinite(video.duration)) {
            bestVideo = video;
            break;
        }

        const rect = video.getBoundingClientRect();
        const area = rect.width * rect.height;
        if (area > maxArea) {
            maxArea = area;
            bestVideo = video;
        }
    }

    const videoElement = bestVideo;

    if (videoElement) {
        const duration =
            videoElement.duration && Number.isFinite(videoElement.duration)
                ? Math.floor(videoElement.duration * 1000)
                : 0;

        const current =
            videoElement.currentTime &&
            Number.isFinite(videoElement.currentTime)
                ? Math.floor(videoElement.currentTime * 1000)
                : 0;

        return {
            currentMs: current,
            durationMs: duration,
            isPaused: videoElement.paused || videoElement.ended,
        };
    }

    const elapsedElement = document.querySelector(".jw-text-elapsed");
    const countdownElement = document.querySelector(".jw-text-countdown");
    const pausedElement = document.querySelector(".jw-state-paused");

    if (elapsedElement || countdownElement) {
        const currentMs = parseTimeText(elapsedElement?.textContent);
        const remainingMs = parseTimeText(countdownElement?.textContent);

        return {
            currentMs,
            durationMs: currentMs + remainingMs,
            isPaused: !!pausedElement,
        };
    }

    return {
        currentMs: 0,
        durationMs: 0,
        isPaused: null,
    };
}
```

### `src/domains/scraper/index.ts`

```typescript
import type { AnimeSite } from "@/shared/types";

type StrategyModule = AnimeSite;

function keyFromFilename(filename: string): string {
    return filename
        .replace(/^\.\/sites\//, "")
        .replace(/\.ts$/, "")
        .replace(/\.test$/, "");
}

const strategyModules = import.meta.glob<StrategyModule>("./sites/*.ts", {
    eager: true,
    import: "default",
});

function loadStrategies(): AnimeSite[] {
    const strategies: AnimeSite[] = [];

    for (const [path, module] of Object.entries(strategyModules)) {
        const key = keyFromFilename(path);

        if (key === "index" || key.endsWith(".test")) continue;

        const strategy = module;
        if (!strategy) {
            console.warn(`[scraper] No default export in ${path}, skipping`);
            continue;
        }

        (strategy as AnimeSite & { key: string }).key = key;

        if (!strategy.displayName) {
            strategy.displayName = key
                .split("-")
                .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
                .join(" ");
        }

        strategies.push(strategy);
    }

    strategies.sort((a, b) => {
        const keyA = (a as AnimeSite & { key: string }).key;
        const keyB = (b as AnimeSite & { key: string }).key;
        return keyA.localeCompare(keyB);
    });

    return strategies;
}

export const strategies: AnimeSite[] = loadStrategies();

export const strategyByKey: Record<string, AnimeSite> = Object.fromEntries(
    strategies.map((s) => [(s as AnimeSite & { key: string }).key, s]),
);

export function getContentScriptMatches(): string[] {
    const matches = new Set<string>();

    for (const strategy of strategies) {
        for (const domain of strategy.domains) {
            matches.add(`*://${domain}/*`);
        }

        if (strategy.iframe_src) {
            for (const src of strategy.iframe_src) {
                matches.add(`*://${src}/*`);
            }
        }
    }

    return Array.from(matches);
}
```

### `src/domains/scraper/config.ts`

```typescript
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SITES_DIR = join(__dirname, "sites");

interface SiteStrategy {
    domains: string[];
    iframe_src?: string[];
}

function parseSiteStrategy(fileContent: string): SiteStrategy | null {
    const domainsMatch = fileContent.match(/domains:\s*\[([^\]]+)\]/);
    const iframeMatch = fileContent.match(/iframe_src:\s*\[([^\]]+)\]/);

    if (!domainsMatch?.[1]) return null;

    const domains = domainsMatch[1]
        .split(",")
        .map((d) => d.trim().replace(/['"]/g, ""))
        .filter(Boolean);

    let iframe_src: string[] = [];
    if (iframeMatch?.[1]) {
        iframe_src = iframeMatch[1]
            .split(",")
            .map((s) => s.trim().replace(/['"]/g, ""))
            .filter(Boolean);
    }

    return { domains, iframe_src };
}

export function getContentScriptMatches(): string[] {
    const matches = new Set<string>();

    const files = readdirSync(SITES_DIR).filter(
        (f) => f.endsWith(".ts") && f !== "index.ts" && !f.endsWith(".test.ts"),
    );

    for (const file of files) {
        const filePath = join(SITES_DIR, file);
        const content = readFileSync(filePath, "utf-8");
        const strategy = parseSiteStrategy(content);

        if (!strategy) {
            console.warn(`[scraper] Could not parse ${file}, skipping`);
            continue;
        }

        for (const domain of strategy.domains) {
            matches.add(`*://${domain}/*`);
        }

        if (strategy.iframe_src) {
            for (const src of strategy.iframe_src) {
                matches.add(`*://${src}/*`);
            }
        }
    }

    return Array.from(matches);
}
```

### `src/domains/playback/index.ts`

```typescript
export {
    clearAnimeState,
    commitBroadcast,
    evaluateDiscordUpdate,
    getCurrentState,
    getRawState,
    hasActiveSession,
    updateAnimeMetadata,
    updateProgressStats,
} from "./state";
```

### `src/domains/playback/state.ts`

```typescript
import type { AnimeMetadata, AnimeState, ProgressStats } from "@/shared/types";

interface InternalAnimeState {
    title: string | null;
    episode: string | null;
    episodeName: string | undefined;
    coverUrl: string | null;
    isPaused: boolean;
    currentMs: number;
    durationMs: number;
    siteKey: string | null;
    tabId: number | null;
    pageUrl: string | null;
    updatedAt: number;
}

const initialInternalState: InternalAnimeState = {
    title: null,
    episode: null,
    episodeName: undefined,
    coverUrl: null,
    isPaused: false,
    currentMs: 0,
    durationMs: 0,
    siteKey: null,
    tabId: null,
    pageUrl: null,
    updatedAt: Date.now(),
};

let currentAnimeState: InternalAnimeState = { ...initialInternalState };

interface BroadcastState {
    title: string | null;
    episode: string | null;
    coverUrl: string;
    episodeName: string | undefined;
    isPaused: boolean;
    estimatedStart: number;
    durationMs: number;
}

let lastBroadcast: BroadcastState = {
    title: null,
    episode: null,
    coverUrl: "",
    episodeName: undefined,
    isPaused: false,
    estimatedStart: 0,
    durationMs: 0,
};

let lastValidMetadataTime = 0;
const METADATA_TTL = 30_000;

export function clearAnimeState(): void {
    currentAnimeState = { ...initialInternalState };

    lastBroadcast = {
        title: null,
        episode: null,
        coverUrl: "",
        episodeName: undefined,
        isPaused: false,
        estimatedStart: 0,
        durationMs: 0,
    };
    lastValidMetadataTime = 0;
}

export function updateAnimeMetadata(
    metadata: Partial<AnimeMetadata> & {
        siteKey?: string;
        tabId?: number;
        pageUrl?: string;
    },
): void {
    if (metadata.title !== undefined) currentAnimeState.title = metadata.title;
    if (metadata.episode !== undefined)
        currentAnimeState.episode = metadata.episode;
    if (metadata.episodeName !== undefined)
        currentAnimeState.episodeName = metadata.episodeName ?? undefined;
    if (metadata.coverUrl !== undefined)
        currentAnimeState.coverUrl = metadata.coverUrl;
    if (metadata.siteKey !== undefined)
        currentAnimeState.siteKey = metadata.siteKey;
    if (metadata.tabId !== undefined) currentAnimeState.tabId = metadata.tabId;
    if (metadata.pageUrl !== undefined)
        currentAnimeState.pageUrl = metadata.pageUrl;
}

export function updateProgressStats(progress: Partial<ProgressStats>): void {
    if (progress.currentMs !== undefined)
        currentAnimeState.currentMs = progress.currentMs ?? 0;
    if (progress.durationMs !== undefined)
        currentAnimeState.durationMs = progress.durationMs ?? 0;
    if (progress.isPaused !== undefined)
        currentAnimeState.isPaused = progress.isPaused ?? false;
    currentAnimeState.updatedAt = Date.now();
}

export function evaluateDiscordUpdate(
    messageType: "INFO_UPDATE" | "TIME_UPDATE",
): { shouldUpdate: boolean; newEstimatedStart: number } {
    const newEstimatedStart =
        messageType === "TIME_UPDATE"
            ? Date.now() - currentAnimeState.currentMs
            : lastBroadcast.estimatedStart;

    const timeDrift = Math.abs(
        newEstimatedStart - lastBroadcast.estimatedStart,
    );

    const hasInfoChanged =
        currentAnimeState.title !== lastBroadcast.title ||
        currentAnimeState.episode !== lastBroadcast.episode ||
        currentAnimeState.coverUrl !== lastBroadcast.coverUrl ||
        currentAnimeState.episodeName !== lastBroadcast.episodeName;

    const hasStateChanged =
        currentAnimeState.isPaused !== lastBroadcast.isPaused;

    const hasDurationChanged =
        Math.abs(currentAnimeState.durationMs - lastBroadcast.durationMs) >
        1000;

    const hasTimeDrifted =
        !currentAnimeState.isPaused &&
        currentAnimeState.durationMs > 0 &&
        timeDrift > 2500 &&
        messageType === "TIME_UPDATE";

    const isCurrentEmpty = currentAnimeState.title === null;
    const isPrevEmpty =
        lastBroadcast.title === null || lastBroadcast.title === "";

    if (isCurrentEmpty && !isPrevEmpty) {
        const timeSinceValidMetadata = Date.now() - lastValidMetadataTime;
        if (timeSinceValidMetadata < METADATA_TTL) {
            return { shouldUpdate: false, newEstimatedStart };
        }
    }

    if (isCurrentEmpty && isPrevEmpty) {
        return { shouldUpdate: false, newEstimatedStart };
    }

    const shouldUpdate =
        hasInfoChanged ||
        hasStateChanged ||
        hasDurationChanged ||
        hasTimeDrifted;

    if (!isCurrentEmpty && (messageType === "INFO_UPDATE" || shouldUpdate)) {
        lastValidMetadataTime = Date.now();
    }

    return { shouldUpdate, newEstimatedStart };
}

export function commitBroadcast(newEstimatedStart: number): void {
    lastBroadcast = {
        title: currentAnimeState.title,
        episode: currentAnimeState.episode,
        coverUrl: currentAnimeState.coverUrl ?? "",
        episodeName: currentAnimeState.episodeName,
        isPaused: currentAnimeState.isPaused,
        estimatedStart: newEstimatedStart,
        durationMs: currentAnimeState.durationMs,
    };
}

export function getCurrentState(): AnimeState | null {
    if (currentAnimeState.title === null) return null;

    return {
        title: currentAnimeState.title ?? "",
        episode: currentAnimeState.episode ?? "",
        episodeName: currentAnimeState.episodeName,
        coverUrl: currentAnimeState.coverUrl ?? "",
        isPaused: currentAnimeState.isPaused,
        currentMs: currentAnimeState.currentMs,
        durationMs: currentAnimeState.durationMs,
        siteKey: currentAnimeState.siteKey ?? undefined,
        pageUrl: currentAnimeState.pageUrl ?? undefined,
        updatedAt: currentAnimeState.updatedAt,
    };
}

export function getRawState(): InternalAnimeState {
    return { ...currentAnimeState };
}

export function hasActiveSession(): boolean {
    return currentAnimeState.title !== null;
}
```

### `src/domains/leaderboard/client.ts`

```typescript
/**
 * Leaderboard API Client
 * Handles leaderboard data fetching and user preferences
 */

import type {
    LeaderboardPeriod,
    LeaderboardQueryParams,
    LeaderboardResponse,
    UserPreferencesResponse,
    UserStatsResponse,
} from "@/shared/api";
import { apiClient, safeApiCall } from "@/shared/api";
import { logger } from "@/shared/logger";
import {
    backendJwt,
    leaderboard as leaderboardStorage,
    userStats as userStatsStorage,
} from "@/shared/storage";

/**
 * Fetch public leaderboard for a given period
 */
export async function fetchLeaderboard(
    params: LeaderboardQueryParams = {},
): Promise<LeaderboardResponse | null> {
    return safeApiCall(async () => {
        const data = await apiClient.getLeaderboard(params);
        await leaderboardStorage.setValue({
            period: params.period ?? "weekly",
            entries: data.entries,
            fetchedAt: Date.now(),
        });
        return data;
    });
}

/**
 * Fetch authenticated user's stats
 */
export async function fetchUserStats(): Promise<UserStatsResponse | null> {
    const jwt = await backendJwt.getValue();
    if (!jwt) {
        logger.log("[leaderboard] No JWT available, skipping user stats fetch");
        return null;
    }

    return safeApiCall(async () => {
        apiClient.setToken(jwt);
        const data = await apiClient.getUserStats();
        await userStatsStorage.setValue({
            ...data,
            fetchedAt: Date.now(),
        });
        return data;
    });
}

/**
 * Update leaderboard opt-in preference
 */
export async function updateLeaderboardOptIn(
    optIn: boolean,
): Promise<UserPreferencesResponse | null> {
    const jwt = await backendJwt.getValue();
    if (!jwt) {
        logger.log("[leaderboard] No JWT available, cannot update preferences");
        return null;
    }

    return safeApiCall(async () => {
        apiClient.setToken(jwt);
        const data = await apiClient.updatePreferences({
            leaderboardOptIn: optIn,
        });
        // Update local storage to reflect the change immediately
        const currentStats = await userStatsStorage.getValue();
        if (currentStats) {
            await userStatsStorage.setValue({
                ...currentStats,
                leaderboardOptIn: optIn,
                fetchedAt: Date.now(),
            });
        }
        return data;
    });
}

/**
 * Refresh all leaderboard-related data
 */
export async function refreshLeaderboardData(
    period: LeaderboardPeriod = "weekly",
): Promise<void> {
    await Promise.all([
        fetchLeaderboard({ period, limit: 20 }),
        fetchUserStats(),
    ]);
}
```

### `src/domains/leaderboard/heartbeat.ts`

```typescript
/**
 * Leaderboard Heartbeat
 * Sends watch-time sync to backend every 60s when conditions are met
 */

import { getRawState, hasActiveSession } from "@/domains/playback";
import { gateway } from "@/entrypoints/background/state";
import type { WatchTimeSyncRequest } from "@/shared/api";
import { ApiError, apiClient } from "@/shared/api";
import { logger } from "@/shared/logger";
import {
    activityEnabled,
    backendJwt,
    disabledSites,
    leaderboardOptIn,
    privacyEnabled,
} from "@/shared/storage";

const _HEARTBEAT_INTERVAL_MS = 60_000; // 60 seconds
const MAX_RETRIES = 3;
const BASE_RETRY_DELAY_MS = 1_000;

let heartbeatAlarmCreated = false;
let lastSyncedAt = 0;

/**
 * Check if all conditions are met for sending heartbeat
 */
async function shouldSendHeartbeat(): Promise<boolean> {
    const [
        activityEnabledValue,
        leaderboardOptInValue,
        privacyEnabledValue,
        jwt,
    ] = await Promise.all([
        activityEnabled.getValue(),
        leaderboardOptIn.getValue(),
        privacyEnabled.getValue(),
        backendJwt.getValue(),
    ]);

    if (!activityEnabledValue) return false;
    if (!leaderboardOptInValue) return false;
    if (privacyEnabledValue) return false;
    if (!jwt) return false;
    if (!gateway.isConnected()) return false;
    if (!hasActiveSession()) return false;

    // Check if current site is disabled
    const rawState = getRawState();
    if (rawState.siteKey) {
        const disabledSitesValue = await disabledSites.getValue();
        const disabledSet = new Set(disabledSitesValue ?? []);
        if (disabledSet.has(rawState.siteKey)) return false;
    }

    return true;
}

/**
 * Build the watch-time sync payload
 */
function buildSyncPayload(): WatchTimeSyncRequest {
    const now = Date.now();
    let deltaSeconds = 60;

    if (lastSyncedAt > 0) {
        const elapsedMs = now - lastSyncedAt;
        const elapsedSeconds = Math.floor(elapsedMs / 1000);
        // Cap at elapsed + 5s buffer, max 180s (server also caps at 180)
        deltaSeconds = Math.min(elapsedSeconds + 5, 180);
    }

    const rawState = getRawState();
    const site = rawState.siteKey ?? "unknown";

    lastSyncedAt = now;

    return { deltaSeconds, site };
}

/**
 * Send watch-time sync with retry logic
 */
async function sendHeartbeat(): Promise<boolean> {
    const payload = buildSyncPayload();
    const jwt = await backendJwt.getValue();

    if (!jwt) {
        logger.log("[heartbeat] No JWT available");
        return false;
    }

    apiClient.setToken(jwt);

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
        try {
            const result = await apiClient.syncWatchTime(payload);

            if (result.accepted) {
                logger.log(
                    "[heartbeat] Sync accepted, added:",
                    result.addedSeconds,
                );
                return true;
            }

            if (result.reason === "opted_out") {
                logger.log("[heartbeat] User opted out of leaderboard");
                return false;
            }

            logger.warn("[heartbeat] Sync not accepted:", result);
        } catch (e) {
            if (e instanceof ApiError) {
                if (e.isAuthError()) {
                    logger.warn("[heartbeat] Auth error, clearing JWT");
                    await backendJwt.setValue(null);
                    return false;
                }
                if (e.isRateLimited()) {
                    logger.warn("[heartbeat] Rate limited, will retry");
                }
                if (e.isServerError() || e.isNetworkError()) {
                    logger.warn(
                        `[heartbeat] Attempt ${attempt + 1} failed:`,
                        e.message,
                    );
                }
            } else {
                logger.error("[heartbeat] Unexpected error:", e);
            }
        }

        // Exponential backoff before retry
        if (attempt < MAX_RETRIES - 1) {
            const delay = BASE_RETRY_DELAY_MS * 2 ** attempt;
            await new Promise((resolve) => setTimeout(resolve, delay));
        }
    }

    logger.error("[heartbeat] All retries exhausted");
    return false;
}

/**
 * Alarm handler for periodic heartbeat
 */
export async function onHeartbeatAlarm(): Promise<void> {
    const shouldSend = await shouldSendHeartbeat();
    if (!shouldSend) {
        return;
    }

    await sendHeartbeat();
}

/**
 * Create the heartbeat alarm if conditions are met
 */
export async function ensureHeartbeatAlarm(): Promise<void> {
    const shouldSend = await shouldSendHeartbeat();

    if (shouldSend && !heartbeatAlarmCreated) {
        try {
            await browser.alarms.create("leaderboard_heartbeat", {
                periodInMinutes: 1,
            });
            heartbeatAlarmCreated = true;
            logger.log("[heartbeat] Alarm created");
        } catch (e) {
            logger.error("[heartbeat] Failed to create alarm:", e);
        }
    } else if (!shouldSend && heartbeatAlarmCreated) {
        try {
            await browser.alarms.clear("leaderboard_heartbeat");
            heartbeatAlarmCreated = false;
            logger.log("[heartbeat] Alarm cleared");
        } catch (e) {
            logger.error("[heartbeat] Failed to clear alarm:", e);
        }
    }
}

/**
 * Initialize heartbeat system - call on startup and when settings change
 */
export async function initHeartbeat(): Promise<void> {
    // Set up watchers for conditions that affect heartbeat
    const unwatchers = [
        activityEnabled.watch(() => void ensureHeartbeatAlarm()),
        leaderboardOptIn.watch(() => void ensureHeartbeatAlarm()),
        privacyEnabled.watch(() => void ensureHeartbeatAlarm()),
        backendJwt.watch(() => void ensureHeartbeatAlarm()),
        disabledSites.watch(() => void ensureHeartbeatAlarm()),
    ];

    // Initial check
    await ensureHeartbeatAlarm();

    // Store unwatchers for cleanup if needed (background runs forever)
    // In practice, these run for the lifetime of the background worker
    (
        globalThis as { __heartbeatUnwatchers?: (() => void)[] }
    ).__heartbeatUnwatchers = unwatchers;
}

/**
 * Call when presence updates to potentially trigger immediate sync
 */
export async function onPresenceUpdate(): Promise<void> {
    const shouldSend = await shouldSendHeartbeat();
    if (shouldSend) {
        // Don't await - fire and forget to not block presence updates
        void sendHeartbeat();
    }
}
```

### `src/domains/leaderboard/index.ts`

```typescript
export {
    fetchLeaderboard,
    fetchUserStats,
    refreshLeaderboardData,
    updateLeaderboardOptIn,
} from "./client";
export { initHeartbeat, onHeartbeatAlarm, onPresenceUpdate } from "./heartbeat";
```

### `src/domains/telemetry/events.ts`

```typescript
/**
 * Telemetry Event Builders
 * Anonymous events: install, update, session_ping, site_usage
 * NO PII - only siteKey, utcHour, browser, extVersion
 */

import { installId } from "@/shared/storage";
import { getExtensionVersion } from "@/shared/version";

export type TelemetryEventType =
    | "install"
    | "update"
    | "session_ping"
    | "site_usage";

export interface TelemetryEvent {
    type: TelemetryEventType;
    site_key?: string;
    utc_hour: number;
    browser: string;
    ext_version: string;
}

function getBrowser(): string {
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes("firefox")) return "firefox";
    if (ua.includes("edg")) return "edge";
    return "chrome";
}

function getUtcHour(): number {
    return new Date().getUTCHours();
}

async function _getInstallId(): Promise<string> {
    return installId.getValue();
}

/**
 * Build install event (fired once on first run)
 */
export async function buildInstallEvent(): Promise<TelemetryEvent> {
    return {
        type: "install",
        utc_hour: getUtcHour(),
        browser: getBrowser(),
        ext_version: getExtensionVersion(),
    };
}

/**
 * Build update event (fired on extension update)
 */
export async function buildUpdateEvent(): Promise<TelemetryEvent> {
    return {
        type: "update",
        utc_hour: getUtcHour(),
        browser: getBrowser(),
        ext_version: getExtensionVersion(),
    };
}

/**
 * Build session ping event (fired periodically)
 */
export async function buildSessionPingEvent(
    siteKey?: string,
): Promise<TelemetryEvent> {
    return {
        type: "session_ping",
        site_key: siteKey,
        utc_hour: getUtcHour(),
        browser: getBrowser(),
        ext_version: getExtensionVersion(),
    };
}

/**
 * Build site usage event (fired when user visits a supported site)
 */
export async function buildSiteUsageEvent(
    siteKey: string,
): Promise<TelemetryEvent> {
    return {
        type: "site_usage",
        site_key: siteKey,
        utc_hour: getUtcHour(),
        browser: getBrowser(),
        ext_version: getExtensionVersion(),
    };
}

/**
 * Error aggregate for deduplicated error reporting
 */
export interface ErrorAggregate {
    fingerprint: string;
    entrypoint: "background" | "content" | "popup" | "welcome" | "changelog";
    site_key?: string;
    action: string;
    message: string;
    stack_sample?: string;
    ext_version: string;
}

/**
 * Generate fingerprint for error deduplication
 */
export function generateErrorFingerprint(
    entrypoint: ErrorAggregate["entrypoint"],
    siteKey: string | undefined,
    action: string,
    message: string,
    stackSample: string | undefined,
): string {
    const parts = [
        entrypoint,
        siteKey ?? "none",
        action,
        message,
        stackSample?.slice(0, 500) ?? "none",
    ];
    return parts.join(":");
}

/**
 * Build error aggregate from caught error
 */
export function buildErrorAggregate(
    entrypoint: ErrorAggregate["entrypoint"],
    siteKey: string | undefined,
    action: string,
    error: unknown,
): ErrorAggregate {
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;
    const stackSample = stack?.slice(0, 500);

    return {
        fingerprint: generateErrorFingerprint(
            entrypoint,
            siteKey,
            action,
            message,
            stackSample,
        ),
        entrypoint,
        site_key: siteKey,
        action,
        message,
        stack_sample: stackSample,
        ext_version: getExtensionVersion(),
    };
}
```

### `src/domains/telemetry/index.ts`

```typescript
export {
    fireInstallTelemetry,
    fireUpdateTelemetry,
    flushNow,
    initTelemetry,
    recordError,
    recordSiteUsage,
} from "./batcher";
export {
    buildErrorAggregate,
    buildInstallEvent,
    buildSessionPingEvent,
    buildSiteUsageEvent,
    buildUpdateEvent,
    type ErrorAggregate,
    type TelemetryEvent,
} from "./events";
```

### `src/domains/telemetry/batcher.ts`

```typescript
/**
 * Telemetry Batcher
 * Batches events and errors, flushes periodically
 */

import type { AnalyticsPingRequest } from "@/shared/api";
import { apiClient, safeApiCall } from "@/shared/api";
import { logger } from "@/shared/logger";
import { installId, telemetryEnabled } from "@/shared/storage";
import {
    buildInstallEvent,
    buildSiteUsageEvent,
    buildUpdateEvent,
    type ErrorAggregate,
    type TelemetryEvent,
} from "./events";

const FLUSH_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_BATCH_SIZE = 50;

let eventQueue: TelemetryEvent[] = [];
let errorQueue: ErrorAggregate[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let isInitialized = false;

/**
 * Add event to queue
 */
export function enqueueEvent(event: TelemetryEvent): void {
    if (eventQueue.length >= MAX_BATCH_SIZE) {
        // Drop oldest if queue full
        eventQueue.shift();
    }
    eventQueue.push(event);
}

/**
 * Add error to queue
 */
export function enqueueError(error: ErrorAggregate): void {
    if (errorQueue.length >= MAX_BATCH_SIZE) {
        errorQueue.shift();
    }
    errorQueue.push(error);
}

/**
 * Flush queued events and errors to backend
 */
async function flush(): Promise<void> {
    const enabled = await telemetryEnabled.getValue();
    if (!enabled) {
        // Clear queues if telemetry disabled
        eventQueue = [];
        errorQueue = [];
        return;
    }

    if (eventQueue.length === 0 && errorQueue.length === 0) {
        return;
    }

    const eventsToSend = [...eventQueue];
    const errorsToSend = [...errorQueue];

    // Clear queues immediately to avoid duplicate sends
    eventQueue = [];
    errorQueue = [];

    const installIdValue = await installId.getValue();

    const payload: AnalyticsPingRequest = {
        installId: installIdValue,
        browser: navigator.userAgent.toLowerCase().includes("firefox")
            ? "firefox"
            : navigator.userAgent.toLowerCase().includes("edg")
              ? "edge"
              : "chrome",
        extensionVersion: browser.runtime.getManifest().version,
        os: navigator.platform,
    };

    // Convert events to the format expected by /v1/analytics/ping
    // The API expects a single ping with installId, not a batch of events
    // We'll send the latest event as a ping
    const latestEvent = eventsToSend[eventsToSend.length - 1];
    if (latestEvent) {
        payload.site = latestEvent.site_key;
    }

    await safeApiCall(async () => {
        await apiClient.sendAnalyticsPing(payload);
        logger.log(
            `[telemetry] Flushed ${eventsToSend.length} events, ${errorsToSend.length} errors`,
        );
    });
}

/**
 * Schedule periodic flush
 */
function scheduleFlush(): void {
    if (flushTimer) clearTimeout(flushTimer);
    flushTimer = setTimeout(async () => {
        await flush();
        scheduleFlush();
    }, FLUSH_INTERVAL_MS);
}

/**
 * Initialize telemetry batcher
 */
export async function initTelemetry(): Promise<void> {
    if (isInitialized) return;
    isInitialized = true;

    // Schedule periodic session pings
    scheduleFlush();

    // Also flush on browser close (beforeunload doesn't work in service workers)
    // We'll rely on the periodic flush

    logger.log("[telemetry] Initialized");
}

/**
 * Fire install telemetry event (called from lifecycle listener on install)
 */
export async function fireInstallTelemetry(): Promise<void> {
    const installEvent = await buildInstallEvent();
    enqueueEvent(installEvent);
    await flush();
}

/**
 * Fire update telemetry event (called from lifecycle listener on update)
 */
export async function fireUpdateTelemetry(): Promise<void> {
    const updateEvent = await buildUpdateEvent();
    enqueueEvent(updateEvent);
    await flush();
}

/**
 * Record a site usage event (debounced per site)
 */
const siteUsageTimers = new Map<string, ReturnType<typeof setTimeout>>();

export function recordSiteUsage(siteKey: string): void {
    const existing = siteUsageTimers.get(siteKey);
    if (existing) clearTimeout(existing);

    const timer = setTimeout(async () => {
        siteUsageTimers.delete(siteKey);
        const event = await buildSiteUsageEvent(siteKey);
        enqueueEvent(event);
    }, 10_000); // Debounce 10s

    siteUsageTimers.set(siteKey, timer);
}

/**
 * Record an error for telemetry
 */
export function recordError(error: ErrorAggregate): void {
    enqueueError(error);
}

/**
 * Manually trigger flush (e.g., on settings change)
 */
export async function flushNow(): Promise<void> {
    await flush();
}
```

### `src/domains/changelog/client.ts`

```typescript
/**
 * Changelog API Client
 * Fetches and caches changelog entries from backend
 */

import type { ChangelogEntry, ChangelogsQueryParams } from "@/shared/api";
import { apiClient, safeApiCall } from "@/shared/api";
import { changelogs as changelogsStorage } from "@/shared/storage";

/**
 * Fetch changelogs from backend and update storage
 */
export async function fetchChangelogs(
    params: ChangelogsQueryParams = {},
): Promise<ChangelogEntry[] | null> {
    return safeApiCall(async () => {
        const data = await apiClient.getChangelogs(params);
        await changelogsStorage.setValue(data);
        return data;
    });
}

/**
 * Get cached changelogs from storage
 */
export async function getCachedChangelogs(): Promise<ChangelogEntry[]> {
    return changelogsStorage.getValue();
}

/**
 * Subscribe to changelog changes
 */
export function watchChangelogs(
    callback: (entries: ChangelogEntry[]) => void,
): () => void {
    return changelogsStorage.watch(callback);
}
```

### `src/domains/changelog/index.ts`

```typescript
export {
    fetchChangelogs,
    getCachedChangelogs,
    watchChangelogs,
} from "./client";
```

### `.editorconfig`

```text
root = true

[*]
indent_style = space
indent_size = 4
end_of_line = lf
charset = utf-8
trim_trailing_whitespace = true
insert_final_newline = true

[*.md]
trim_trailing_whitespace = false

```

### `.gitignore`

```text
# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

node_modules
.output
stats.html
stats-*.json
.wxt
web-ext.config.ts

# Editor directories and files
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

# env files
*.env

# test files
test-web.html

```

### `README.md`

````markdown
# AniKehai

<div align="center">
    <img src="./.github/assets/discord-activity.png" width="400" height="auto" alt="discord-activity">
</div>

A lightweight, standalone browser extension that shows the anime you are watching on your Discord profile (Rich Presence). No desktop app needed.

<div align="center">

[![Website](https://img.shields.io/badge/website-anikehai.vercel.app-7c5cff?style=flat&logo=vercel)](https://anikehai.vercel.app/)
![Stars](https://img.shields.io/github/stars/AniKehai/extension?style=flat)
![Forks](https://img.shields.io/github/forks/AniKehai/extension?style=flat)
![Version](https://img.shields.io/github/v/release/AniKehai/extension?style=flat)

<!-- DOWNLOADS:START -->
![GitHub Downloads](https://img.shields.io/badge/github_downloads-671-blue?style=flat&labelColor=555555)
![Firefox Weekly Downloads](https://img.shields.io/badge/firefox_weekly_downloads-9-blue?style=flat&labelColor=555555)
![Firefox Active Users](https://img.shields.io/badge/firefox_active_users-42-blue?style=flat&labelColor=555555)
<!-- DOWNLOADS:END -->

[![Discord Server Invite](.github/assets/discord-invite.svg)](https://discord.gg/3MBMWCJs8d)

</div>

Website: [anikehai.vercel.app](https://anikehai.vercel.app/) has install guides, the supported-site list and an FAQ.

---

## Install

**Firefox (Desktop & Android)**
Open the [Firefox Add-ons page](https://addons.mozilla.org/en-US/firefox/addon/anikehai/) and click **Add to Firefox**.

**Microsoft Edge (Desktop & Android)**
Open the [Edge Add-ons page](https://microsoftedge.microsoft.com/addons/detail/anikehai/dakljfkcpimaaolpikgogaenlikiemha) and click **Get**.

**Chrome (Desktop)**
Not in the Chrome Web Store yet, so install it by hand:

1. Download the `chrome` zip from the [latest release](https://github.com/AniKehai/extension/releases/latest).
2. Unzip it into a normal folder.
3. Open `chrome://extensions` and turn on **Developer mode**.
4. Click **Load unpacked** and pick the unzipped folder.

**Android (Kiwi / Lemur)**

1. Install [Kiwi Browser](https://github.com/kiwibrowser/src.next/releases/tag/14310011181).
2. Download the `chrome` zip from the [latest release](https://github.com/AniKehai/extension/releases/latest) to your phone.
3. In Kiwi, open the menu (⋮) → **Extensions** and turn on **Developer mode**.
4. Tap **+ (from .zip/.crx/.user.js)** and pick the zip.

**Then**

1. Open the extension popup and click **Link with Discord**.
2. Open an episode on a [supported site](https://anikehai.vercel.app/#sites). Your status updates by itself.

> Keep Discord open (app or website) with the same account you linked.

## Features

- **Rich Presence:** title, episode, episode name, and Watching / Paused.
- **Progress bar:** elapsed and remaining time through Discord timestamps.
- **Cover art:** sites with protected images (like AnimePahe) use the AniList API.
- **Privacy mode:** Discord only shows "Anime - Private Session".
- **Broadcast toggle:** turn sharing off without logging out.
- **No middleman:** the extension talks directly to Discord. Nothing runs outside your browser.

## Contributing

Bug reports, new sites, docs and code are all welcome.

```bash
git clone https://github.com/AniKehai/extension.git
cd AniKehai
bun install
bun run dev:chrome
```
````

| I want to...            | Read                                                 |
| ----------------------- | ---------------------------------------------------- |
| Set up and run          | [docs/development.md](./docs/development.md)         |
| Understand the code     | [docs/how-it-works.md](./docs/how-it-works.md)       |
| Add a streaming site    | [docs/adding-a-site.md](./docs/adding-a-site.md)     |
| Fix a problem           | [docs/troubleshooting.md](./docs/troubleshooting.md) |
| Know the rules for a PR | [.github/CONTRIBUTING.md](./.github/CONTRIBUTING.md) |

## License

Distributed under the [MIT License](/LICENSE).

<p align="center">Made with ❤️ by Minkxx</p>

````

### `biome.json`
```json
{
    "$schema": "https://biomejs.dev/schemas/2.6.9/schema.json",
    "vcs": {
        "enabled": true,
        "clientKind": "git",
        "useIgnoreFile": true
    },
    "files": {
        "ignoreUnknown": false
    },
    "formatter": {
        "enabled": true,
        "useEditorconfig": true
    },
    "linter": {
        "enabled": true,
        "rules": {
            "preset": "recommended",
            "a11y": {
                "noSvgWithoutTitle": "off"
            }
        }
    },
    "javascript": {
        "formatter": {
            "quoteStyle": "double"
        }
    },
    "css": {
        "parser": {
            "tailwindDirectives": true
        }
    },
    "assist": {
        "enabled": true,
        "actions": {
            "source": {
                "organizeImports": "on"
            }
        }
    }
}

````

### `commitlint.config.ts`

```typescript
export default {
    extends: ["@commitlint/config-conventional"],
    rules: {
        "type-enum": [
            2,
            "always",
            [
                "feat",
                "fix",
                "docs",
                "style",
                "refactor",
                "perf",
                "test",
                "build",
                "ci",
                "chore",
            ],
        ],
        "subject-case": [0],
    },
};
```

### `lefthook.yml`

```yaml
commit-msg:
    commands:
        commitlint:
            run: bunx commitlint --edit {1}

pre-commit:
    parallel: true
    commands:
        biome-check:
            glob: "*.{js,ts,jsx,tsx,json}"
            run: bunx biome check --write --no-errors-on-unmatched {staged_files}
            stage_fixed: true
        typecheck:
            run: bun run typecheck
```

### `tsconfig.json`

```json
{
    "extends": "./.wxt/tsconfig.json",
    "compilerOptions": {
        "allowImportingTsExtensions": true,
        "jsx": "react-jsx"
    }
}
```

### `BACKEND_API_SPEC.md`

````markdown
# AniKehai v3.0.0 — Backend API Specification

> Complete Supabase PostgreSQL schema + Vercel serverless endpoints for the **separate backend repository** (serves extension + `anikehai.vercel.app` landing page).

---

## 1. Repository Overview

| Aspect        | Value                                                            |
| ------------- | ---------------------------------------------------------------- |
| **Repo Name** | `anikehai/backend` (suggested)                                   |
| **Stack**     | Supabase (PostgreSQL) + Vercel (Serverless Functions)            |
| **Tier**      | Free — Zero credit card required                                 |
| **Domains**   | `api.anikehai.vercel.app` (API), `anikehai.vercel.app` (Landing) |
| **Shared By** | Browser Extension + Landing Page + Discord Bot (future)          |

---

## 2. Supabase PostgreSQL Schema

### 2.1 Migration: `001_v3_init.sql`

```sql
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- LEADERBOARD USERS
-- ============================================================
CREATE TABLE leaderboard_users (
    discord_id          TEXT PRIMARY KEY,           -- Discord snowflake
    username            TEXT NOT NULL,              -- Discord username (no discriminator)
    display_name        TEXT NOT NULL,              -- Global name or username
    avatar_hash         TEXT,                       -- Discord avatar hash
    opt_in              BOOLEAN NOT NULL DEFAULT FALSE,  -- Leaderboard opt-in
    is_server_member    BOOLEAN NOT NULL DEFAULT FALSE,  -- Verified AniKehai server member
    last_verified_at    TIMESTAMPTZ,                -- Last membership verification
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_leaderboard_users_opt_in ON leaderboard_users (opt_in) WHERE opt_in = TRUE;
CREATE INDEX idx_leaderboard_users_server_member ON leaderboard_users (is_server_member) WHERE is_server_member = TRUE;

-- ============================================================
-- WEEKLY WATCH STATS (Composite PK: discord_id + week_start_utc)
-- ============================================================
CREATE TABLE weekly_watch_stats (
    discord_id          TEXT NOT NULL REFERENCES leaderboard_users(discord_id) ON DELETE CASCADE,
    week_start_utc      DATE NOT NULL,              -- ISO week start (Monday 00:00 UTC)
    total_seconds       BIGINT NOT NULL DEFAULT 0,  -- Accumulated watch time
    episodes_watched    INT NOT NULL DEFAULT 0,     -- Episode count (heuristic)
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (discord_id, week_start_utc)
);

CREATE INDEX idx_weekly_watch_stats_week ON weekly_watch_stats (week_start_utc DESC);

-- Atomic upsert RPC for heartbeat (server-side rate limiting)
CREATE OR REPLACE FUNCTION record_watch_heartbeat(
    p_discord_id       TEXT,
    p_seconds          INT,                         -- Seconds since last heartbeat (1-300)
    p_week_start_utc   DATE
) RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_max_increment INT := 300;                     -- Cap per heartbeat (5 min)
    v_actual_increment INT;
BEGIN
    -- Clamp increment to prevent inflation
    v_actual_increment := LEAST(GREATEST(p_seconds, 0), v_max_increment);

    INSERT INTO weekly_watch_stats (discord_id, week_start_utc, total_seconds, episodes_watched, updated_at)
    VALUES (p_discord_id, p_week_start_utc, v_actual_increment, 0, NOW())
    ON CONFLICT (discord_id, week_start_utc) DO UPDATE SET
        total_seconds = weekly_watch_stats.total_seconds + v_actual_increment,
        updated_at = NOW();

    -- Episode count heuristic: increment when crossing 20-min boundaries
    -- (Handled client-side via episode change detection, but server can validate)
END;
$$;

-- ============================================================
-- TELEMETRY EVENTS (Anonymous, batched)
-- ============================================================
CREATE TABLE telemetry_events (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type          TEXT NOT NULL CHECK (event_type IN ('install', 'update', 'session_ping', 'site_usage')),
    site_key            TEXT,                       -- Nullable: anikoto, hianime, etc.
    country_code        TEXT,                       -- Derived from x-vercel-ip-country (ISO 3166-1 alpha-2)
    utc_hour            SMALLINT NOT NULL CHECK (utc_hour BETWEEN 0 AND 23),
    browser             TEXT NOT NULL,              -- chrome, firefox, edge
    ext_version         TEXT NOT NULL,              -- e.g., "3.0.0"
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_telemetry_events_type_time ON telemetry_events (event_type, created_at DESC);
CREATE INDEX idx_telemetry_events_site ON telemetry_events (site_key) WHERE site_key IS NOT NULL;

-- ============================================================
-- ERROR AGGREGATES (Deduplicated)
-- ============================================================
CREATE TABLE error_aggregates (
    fingerprint         TEXT PRIMARY KEY,           -- Hash: entrypoint:siteKey:action:message:stackSample
    entrypoint          TEXT NOT NULL,              -- background, content, popup
    site_key            TEXT,                       -- Nullable
    action              TEXT NOT NULL,              -- e.g., "dom_scrape", "set_activity"
    message             TEXT NOT NULL,              -- Error message
    stack_sample        TEXT,                       -- First 500 chars of stack
    ext_version         TEXT NOT NULL,
    occurrence_count    BIGINT NOT NULL DEFAULT 1,
    first_seen_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_seen_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_error_aggregates_entrypoint ON error_aggregates (entrypoint);
CREATE INDEX idx_error_aggregates_version ON error_aggregates (ext_version);

-- Atomic upsert RPC for error ingestion
CREATE OR REPLACE FUNCTION upsert_error_aggregate(
    p_fingerprint       TEXT,
    p_entrypoint        TEXT,
    p_site_key          TEXT,
    p_action            TEXT,
    p_message           TEXT,
    p_stack_sample      TEXT,
    p_ext_version       TEXT
) RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO error_aggregates (fingerprint, entrypoint, site_key, action, message, stack_sample, ext_version, occurrence_count, first_seen_at, last_seen_at)
    VALUES (p_fingerprint, p_entrypoint, p_site_key, p_action, p_message, p_stack_sample, p_ext_version, 1, NOW(), NOW())
    ON CONFLICT (fingerprint) DO UPDATE SET
        occurrence_count = error_aggregates.occurrence_count + 1,
        last_seen_at = NOW(),
        ext_version = p_ext_version;  -- Track latest version
END;
$$;

-- ============================================================
-- CHANGELOGS (Server-driven release notes)
-- ============================================================
CREATE TABLE changelogs (
    version             TEXT PRIMARY KEY,           -- Semver: "3.0.0"
    title               TEXT NOT NULL,              -- "AniKehai v3.0.0"
    released_at         TIMESTAMPTZ NOT NULL,
    summary             TEXT NOT NULL,              -- Short description
    changes             JSONB NOT NULL,             -- Structured: { "Added": [], "Fixed": [], "Changed": [] }
    published           BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_changelogs_published ON changelogs (published, released_at DESC) WHERE published = TRUE;

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE leaderboard_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE weekly_watch_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE telemetry_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE error_aggregates ENABLE ROW LEVEL SECURITY;
ALTER TABLE changelogs ENABLE ROW LEVEL SECURITY;

-- Service role (Vercel API) has full access
-- Public read policies for landing page / Discord bot

-- Published changelogs: public read
CREATE POLICY "Public read published changelogs" ON changelogs
    FOR SELECT USING (published = TRUE);

-- Weekly stats: public read for leaderboard display
CREATE POLICY "Public read weekly stats" ON weekly_watch_stats
    FOR SELECT USING (TRUE);

-- Leaderboard users: public read for opt-in members only
CREATE POLICY "Public read opted-in users" ON leaderboard_users
    FOR SELECT USING (opt_in = TRUE AND is_server_member = TRUE);

-- Telemetry & errors: NO public read (service role only via Vercel)
-- Service role policies handled by Supabase auth (service_role key)
```
````

---

## 3. Vercel Serverless Endpoints

### 3.1 Environment Variables (Vercel Project Settings)

| Variable                    | Description                                                                           | Required |
| --------------------------- | ------------------------------------------------------------------------------------- | -------- |
| `SUPABASE_URL`              | Supabase project URL                                                                  | Yes      |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (bypasses RLS)                                                       | Yes      |
| `DISCORD_CLIENT_ID`         | Discord Application ID                                                                | Yes      |
| `DISCORD_CLIENT_SECRET`     | Discord Application Secret                                                            | Yes      |
| `DISCORD_GUILD_ID`          | AniKehai Discord Server ID                                                            | Yes      |
| `DISCORD_BOT_TOKEN`         | Bot token for guild membership check                                                  | Yes      |
| `JWT_SECRET`                | HS256 secret for session JWTs (32+ chars)                                             | Yes      |
| `ALLOWED_ORIGINS`           | Comma-separated: `chrome-extension://*,moz-extension://*,https://anikehai.vercel.app` | Yes      |

### 3.2 CORS Configuration (`vercel.json`)

```json
{
    "headers": [
        {
            "source": "/api/(.*)",
            "headers": [
                { "key": "Access-Control-Allow-Origin", "value": "*" },
                {
                    "key": "Access-Control-Allow-Methods",
                    "value": "GET,POST,OPTIONS"
                },
                {
                    "key": "Access-Control-Allow-Headers",
                    "value": "Content-Type, Authorization"
                },
                { "key": "Access-Control-Max-Age", "value": "86400" }
            ]
        }
    ],
    "functions": {
        "api/**/*.ts": {
            "maxDuration": 30
        }
    }
}
```

> Note: Extension origins (`chrome-extension://`, `moz-extension://`) are opaque. Use `*` for `Access-Control-Allow-Origin` with credential-less requests. For stricter control, validate `Origin` header in code against `ALLOWED_ORIGINS`.

### 3.3 Endpoint Specifications

#### 3.3.1 `POST /api/auth/session`

**Purpose:** Verify Discord user + AniKehai server membership → return JWT

**Request:**

```json
{
    "access_token": "discord_oauth2_access_token"
}
```

**Response (200):**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",  // JWT (24h expiry)
  "user": {
    "discord_id": "123456789012345678",
    "username": "user",
    "display_name": "User",
    "avatar_hash": "abc123"
  },
  "isServerMember": true
}
```

**Response (401):** `{ "error": "Invalid or expired Discord token" }`
**Response (403):** `{ "error": "Not a member of AniKehai Discord server" }`

**Implementation:**

1. `GET https://discord.com/api/users/@me` with `Authorization: Bearer <access_token>`
2. `GET https://discord.com/api/guilds/{GUILD_ID}/members/{user_id}` with `Authorization: Bot <BOT_TOKEN>`
3. If member → upsert `leaderboard_users` (discord_id, username, display_name, avatar_hash, is_server_member=true, last_verified_at=NOW())
4. Generate JWT: `{ sub: discord_id, iat: now, exp: now+24h }` signed with `JWT_SECRET`
5. Return JWT + user + `isServerMember`

#### 3.3.2 `POST /api/leaderboard/heartbeat`

**Purpose:** Increment watch-time for opted-in server members

**Auth:** `Authorization: Bearer <JWT>`

**Request:**

```json
{
  "seconds": 60,                    // Seconds since last heartbeat (1-300)
  "week_start_utc": "2026-12-01"    // ISO week start (Monday)
}
```

**Response (200):** `{ "success": true, "total_seconds": 3600 }`
**Response (400):** `{ "error": "Invalid payload" }`
**Response (401):** `{ "error": "Invalid or expired token" }`
**Response (403):** `{ "error": "Leaderboard not enabled or not a server member" }`

**Implementation:**

1. Verify JWT → extract `discord_id`
2. Check `leaderboard_users`: `opt_in = true AND is_server_member = true`
3. Call `record_watch_heartbeat(discord_id, seconds, week_start_utc)`
4. Return updated `total_seconds`

**Rate Limiting:** Server-side via `record_watch_heartbeat` RPC (max 300s per call)

#### 3.3.3 `GET /api/leaderboard/weekly`

**Purpose:** Public weekly leaderboard for landing page + Discord bot

**Query Params:**

- `week_start_utc` (optional, default: current ISO week)

**Response (200):**

```json
{
  "week_start_utc": "2026-12-01",
  "entries": [
    { "rank": 1, "discord_id": "...", "display_name": "User", "avatar_hash": "abc", "total_seconds": 7200, "episodes_watched": 12 },
    ...
  ]
}
```

**Implementation:**

1. Join `weekly_watch_stats` + `leaderboard_users` (filtered: `opt_in=true AND is_server_member=true`)
2. Order by `total_seconds DESC`
3. Limit 50
4. Add `rank` in application code

**Caching:** `Cache-Control: s-maxage=60, stale-while-revalidate=120`

#### 3.3.4 `POST /api/telemetry/ingest`

**Purpose:** Batched anonymous events + error aggregates

**Request:**

```json
{
    "events": [
        {
            "type": "session_ping",
            "site_key": "hianime",
            "utc_hour": 14,
            "browser": "chrome",
            "ext_version": "3.0.0"
        },
        {
            "type": "site_usage",
            "site_key": "aniwave",
            "utc_hour": 14,
            "browser": "firefox",
            "ext_version": "3.0.0"
        }
    ],
    "errors": [
        {
            "fingerprint": "content:hianime:dom_scrape:TypeError:Cannot read...",
            "entrypoint": "content",
            "site_key": "hianime",
            "action": "dom_scrape",
            "message": "Cannot read properties of null",
            "stack_sample": "TypeError: Cannot read...",
            "ext_version": "3.0.0"
        }
    ]
}
```

**Response (200):** `{ "success": true, "events_ingested": 2, "errors_ingested": 1 }`

**Implementation:**

1. Derive `country_code` from `x-vercel-ip-country` header (discard IP)
2. Batch insert `telemetry_events` (ignore `site_key` if null)
3. For each error: call `upsert_error_aggregate(...)`
4. Return counts

**No Auth Required** — Anonymous, rate-limited by Vercel (100 req/10s per IP)

#### 3.3.5 `GET /api/changelog`

**Purpose:** Published release notes for `changelog.html` + landing page

**Query Params:**

- `limit` (optional, default: 10)

**Response (200):**

```json
{
    "changelogs": [
        {
            "version": "3.0.0",
            "title": "AniKehai v3.0.0",
            "released_at": "2026-12-01T00:00:00Z",
            "summary": "Major rewrite with multi-tab lease, customization, onboarding",
            "changes": {
                "Added": [
                    "Session lease manager",
                    "Presence customization",
                    "2-step onboarding"
                ],
                "Fixed": ["PiP support", "Cover fallback", "SPA navigation"],
                "Changed": ["Reactive popup", "Domain-driven architecture"]
            }
        }
    ]
}
```

**Implementation:**

1. `SELECT * FROM changelogs WHERE published = TRUE ORDER BY released_at DESC LIMIT $1`
2. Return array

**Caching:** `Cache-Control: s-maxage=300, stale-while-revalidate=600`

---

## 4. Extension → Backend Integration

### 4.1 Base URL

```typescript
// src/shared/api/client.ts
const API_BASE = import.meta.env.WXT_API_BASE_URL; // e.g., "https://api.anikehai.vercel.app"
```

### 4.2 Offline Resilience (Mandatory)

```typescript
// All API calls wrapped:
async function safeApiCall<T>(fn: () => Promise<T>): Promise<T | null> {
    if (!API_BASE) return null; // Unset → skip silently
    try {
        return await fn();
    } catch (e) {
        logger.warn("[api] Call failed, continuing offline:", e);
        return null; // Never throw — core Discord RP must work
    }
}
```

### 4.3 Auth Flow (Extension)

1. User completes Discord OAuth PKCE in extension
2. Extension calls `POST /api/auth/session` with Discord `access_token`
3. Backend returns JWT + `isServerMember`
4. Extension stores JWT in `storage.local` (`backend_jwt`)
5. Subsequent calls include `Authorization: Bearer <JWT>`

### 4.4 Leaderboard Heartbeat (Background)

- `browser.alarms` every 60s
- Only fires when: `leaderboardOptIn && isServerMember && activityEnabled && !privacyEnabled && leaseHeld`
- Sends `seconds: 60` (or actual delta)

---

## 5. Landing Page (`anikehai.vercel.app`) Data Needs

| Page        | Endpoint                      | Data                                   |
| ----------- | ----------------------------- | -------------------------------------- |
| Home        | `GET /api/changelog`          | Latest 3 versions for "Recent Updates" |
| Leaderboard | `GET /api/leaderboard/weekly` | Top 50 for current week                |
| Changelog   | `GET /api/changelog?limit=50` | Full history                           |

All landing page calls are **unauthenticated, public, cached**.

---

## 6. Discord Bot (Future) Data Needs

| Feature                | Endpoint                      | Auth          |
| ---------------------- | ----------------------------- | ------------- |
| `/leaderboard` command | `GET /api/leaderboard/weekly` | None (public) |
| Weekly announcement    | `GET /api/leaderboard/weekly` | None (public) |

---

## 7. Deployment Checklist (Backend Repo)

- [ ] Create Supabase project → run `001_v3_init.sql` in SQL Editor
- [ ] Create Vercel project → connect GitHub repo
- [ ] Add all Environment Variables in Vercel
- [ ] Deploy → verify `https://api.anikehai.vercel.app/api/changelog` returns `[]`
- [ ] Insert test changelog: `INSERT INTO changelogs ...`
- [ ] Verify CORS with extension origin (test in browser console)
- [ ] Set `WXT_API_BASE_URL=https://api.anikehai.vercel.app` in extension `.env`
- [ ] Test full flow: Extension OAuth → `/auth/session` → JWT → `/leaderboard/heartbeat`

---

## 8. Free Tier Limits (Supabase + Vercel)

| Resource          | Supabase Free | Vercel Free             |
| ----------------- | ------------- | ----------------------- |
| Database          | 500 MB        | —                       |
| API Requests      | 50k/mo        | 100 GB-hrs/mo           |
| Function Duration | —             | 10s (hobby) / 60s (pro) |
| Bandwidth         | 5 GB          | 100 GB                  |
| Edge Functions    | —             | Unlimited               |

**Estimated v3.0.0 Usage:**

- Leaderboard: ~500 users × 1 heartbeat/min = 21.6M req/mo → **Exceeds Supabase free**
- **Mitigation:** Batch heartbeats client-side (flush every 5 min = 300s) → 4.3M req/mo
- Telemetry: ~10k events/day = 300k/mo → OK
- Errors: ~1k/day = 30k/mo → OK

---

*End of BACKEND_API_SPEC.md — This is the contract for the separate backend repository.*

````

### `.claude/skills/wxt-extension/SKILL.md`
```markdown
# WXT Extension Skill

> Guidance for working with WXT (Web Extension Tools) in this codebase.

---

## Key WXT Concepts

### Entrypoints

| Type                   | Definition                                | Use Case                                    |
| ---------------------- | ----------------------------------------- | ------------------------------------------- |
| `defineBackground`     | Service worker (MV3)                      | Background orchestration, alarms, listeners |
| `defineContentScript`  | Content script + `main(ctx)`              | Page scraping, SPA observation              |
| `defineUnlistedScript` | HTML + script (popup, welcome, changelog) | UI pages                                    |

### Context (`ctx`) in Content Scripts

```typescript
defineContentScript({
    matches: ["*://example.com/*"],
    allFrames: true,
    main(ctx) {
        // ctx.setInterval(fn, ms) — Survives navigation, auto-cleanup
        // ctx.addEventListener("wxt:locationchange", handler) — SPA navigation
        // ctx.onInvalidated(() => cleanup) — Cleanup on unload
    },
});
````

### Storage (`wxt/utils/storage`)

```typescript
import { storage } from "wxt/utils/storage";

const mySetting = storage.defineItem<Type>("local:key", { fallback: defaultValue });

// Reactive watcher
const unwatch = mySetting.watch((newVal, oldVal) => { ... });
// Call unwatch() to stop
```

### Manifest Generation (`wxt.config.ts`)

```typescript
export default defineConfig({
  manifest: ({ browser }) => ({
    permissions: ["storage", "alarms", "scripting"],
    optional_host_permissions: ["*://*/*"],
    host_permissions: [...],
    browser_specific_settings: {
      gecko: {
        id: "anime-rpc@minkxx.dev",
        data_collection_permissions: { required: ["none"] } // or ["telemetry"]
      }
    }
  }),
  vite: () => ({ plugins: [tailwindcss()] })
});
```

### Multi-Browser Builds

```bash
bun run build:chrome   # wxt build
bun run build:firefox  # wxt build -b firefox
bun run build:edge     # wxt build -b edge
```
Runtime detection: `import.meta.env.BROWSER` → `"chrome" | "firefox" | "edge"`

### Unlisted HTML Entrypoints

```typescript
// wxt.config.ts
export default defineConfig({
    // ...
    // Popup, welcome, changelog are auto-detected from:
    // src/entrypoints/popup/index.html
    // src/entrypoints/welcome/index.html
    // src/entrypoints/changelog/index.html
});
```

---

## This Project's WXT Patterns

### Background (`src/entrypoints/background/index.ts`)

```typescript
export default defineBackground(() => {
    // Initialize Sentry
    // Connect Discord Gateway
    // Setup listeners (tabs, storage, messages)
    // Hydrate session lease from storage.session
});
```

### Content Script (`src/entrypoints/content.ts`)

```typescript
export default defineContentScript({
    matches: [...extractMatches(strategies)],
    allFrames: true,
    main(ctx) {
        // Listen to wxt:locationchange
        // Setup MutationObserver
        // Use ctx.setInterval for polling (reactive to storage)
    },
});
```

### Storage Items Location

`src/shared/storage/*.ts` — All typed `defineItem` exports

---

## Common Tasks

### Add New Permission

1. Edit `wxt.config.ts` manifest function
2. Run `bun run build:chrome` to verify

### Add New Content Script Match

1. Add domain to site strategy in `src/domains/scraper/sites/`
2. `extractMatches(strategies)` auto-includes in manifest

### Create New Unlisted Page

1. Create `src/entrypoints/{name}/index.html`
2. Create `src/entrypoints/{name}/App.tsx`
3. WXT auto-detects and builds

---

## Debugging Tips

- `bun run dev:chrome` — Opens extension in Chrome with HMR
- `chrome://extensions` → Enable "Developer mode" → "Load unpacked" → `.output/chrome-mv3`
- Background console: Service worker → "Inspect views: background page"
- Content script console: Page DevTools → Console (filter by extension ID)

---

_Reference: WXT docs at https://wxt.dev_

````

### `.claude/skills/site-scraper/SKILL.md`
```markdown
# Site Scraper Skill

> Guidance for the multi-site anime scraping architecture.

---

## Architecture Overview

### Site Strategy Interface (`src/domains/scraper/index.ts`)

```typescript
interface AnimeSite {
    domains: string[]; // Main frame hostnames
    iframe_src: string[]; // Cross-origin player iframe hosts
    getAnimeMetadata: () => AnimeMetadata;
    getProgressStats: () => ProgressStats;
    displayName?: string; // Optional UI display name (defaults to key)
}
````

### Zero-Config Auto-Loaded Sites (v3.0.0)

**No manual `index.ts` array.** Adding a new site requires **only** creating a file in `src/domains/scraper/sites/<siteKey>.ts`.

- **Canonical `key`** — Derived from filename: `hianime.ts` → `"hianime"`, `miruro-v2.ts` → `"miruro-v2"`. Used by `disabledSites`, `customDomains`, popup toggles, telemetry `siteKey`.
- **`displayName`** — Optional metadata on `AnimeSite` for UI (defaults to key with first letter capitalized).
- **Auto-discovery** — `strategies` array and `strategyByKey` map are automatically generated from all `./sites/*.ts` files (excluding `index.ts` and `*.test.ts`).
- **Dual-compatible loader** — Works in both:
    - `wxt.config.ts` (Bun/Node config-evaluation time via `import.meta.glob` or synchronous `glob` + dynamic import)
    - Vite runtime bundle (`content.ts`, `popup`) via Vite virtual module / `import.meta.glob`

### Match Pattern Extraction

```typescript
// src/domains/scraper/extractor.ts
export function extractMatches(strategies: AnimeSite[]): string[] {
    // Generates "*://domain/*" for manifest host_permissions
    // Includes both domains and iframe_src
}
```

---

## 14 Supported Sites (v3.0.0)

| Site Key    | Domain(s)       | Iframe Sources                     | Notes                      |
| ----------- | --------------- | ---------------------------------- | -------------------------- |
| `anikoto`   | `anikoto.com`   | —                                  | Direct video               |
| `aniwave`   | `aniwave.to`    | —                                  | Direct video               |
| `animepahe` | `animepahe.com` | `animepahe.com`                    | Iframe player              |
| `hianime`   | `hianime.fm`    | `zokoanime.video`, `megaplay.buzz` | Complex SPA                |
| `aniwatch`  | `aniwatchtv.to` | —                                  | Direct video               |
| `reanime`   | `reanime.to`    | —                                  | Direct video               |
| `kaa`       | `kaa.lt`        | —                                  | Special episode page logic |
| `miruro`    | `miruro.tv`     | —                                  | Direct video               |
| `myanimex`  | `myanimex.com`  | —                                  | Direct video               |
| `miruro-v2` | `miruro.com`    | —                                  | New domain                 |
| `voiranime` | `voir-anime.to` | —                                  | Direct video               |
| `anigum`    | `anigum.com`    | —                                  | Direct video               |
| `banime`    | `banime.moe`    | —                                  | Direct video               |
| `animex`    | `animex.fun`    | —                                  | Direct video               |

---

## Scraper Implementation Patterns

### Metadata Extraction (`getAnimeMetadata`)

```typescript
getAnimeMetadata: () => {
  const titleElement = document.querySelector(".selector");
  const title = titleElement?.textContent?.trim();
  // Return { title, episode, episodeName, coverUrl } — all nullable
  return { title: title ?? null, ... };
}
```

### Progress Extraction (`getProgressStats`)

```typescript
getProgressStats: () => getStandardVideoStats();
// Or custom logic for JW Player, etc.
```

### Standard Video Stats (`parser.ts`)

```typescript
export function getStandardVideoStats(): ProgressStats {
    // 1. Find best <video> element (playing, largest area)
    // 2. Extract currentTime, duration, paused
    // 3. Fallback: JW Player text elements (.jw-text-elapsed, .jw-text-countdown)
    // 4. Return { currentMs, durationMs, isPaused }
}
```

---

## Content Script Integration (`src/entrypoints/content.ts`)

### Frame Detection

```typescript
const isIframe = window !== window.top;
const isMainFrame = !isIframe && metaStrategy;
const isVideoFrame = isIframe && iframeStrategy;
```

### Authority Roles

- **Main Frame** = Metadata Authority (title, episode, cover)
- **Video Iframe** = Time Authority (currentMs, durationMs, isPaused)

### Coordination (BroadcastChannel)

```typescript
const coordinationChannel = new BroadcastChannel(
    "anikehai-presence-coordination",
);
// Main frame posts "INFO_UPDATE_SENT"
// Iframe posts "TIME_UPDATE_SENT"
```

### SPA Navigation Detection

```typescript
// Primary: WXT location change
ctx.addEventListener("wxt:locationchange", () => {
    // Immediate re-scrape on SPA navigation
});

// Secondary: Debounced MutationObserver (300ms)
const observer = new MutationObserver(
    debounce(() => {
        // Detect episode changes via DOM mutations
    }, 300),
);
observer.observe(document.body, { childList: true, subtree: true });
```

---

## Universal Cover Fallback (v3.0.0)

### Flow

1. Site strategy returns `coverUrl`
2. `sanitizeCoverUrl()` validates against `ALLOWED_COVER_DOMAINS`
3. If rejected/missing → Background calls `fetchAniListCoverByTitle(title)`
4. Cache in `storage.local` (key: `anilist_cover:{title}`)
5. Retry with AniList cover on next cycle

### Allowlist (`sanitize.ts`)

```typescript
const ALLOWED_COVER_DOMAINS = [
    "anilist.co",
    "cdn.myanimelist.net",
    "image.tmdb.org",
    "cdn.anipixcdn.co",
    "aniwaves.ru",
    "hianime.fm",
    "myanimexadmin.online",
    "aniwatch.cx",
    "kaa.lt",
    "voir-anime.to",
    // Add new site CDNs here
];
```

---

## Adding a New Site (Zero-Config)

1. Create `src/domains/scraper/sites/<siteKey>.ts` (filename = canonical key)
2. Implement `AnimeSite` interface with optional `displayName`
3. **No manual registration needed** — auto-discovered at build & runtime
4. Test: `bun run dev:chrome` → navigate to site
5. Verify metadata + progress extraction

---

## Common Selectors by Site Type

| Site Type | Title Selector       | Episode Selector              | Cover Selector                         |
| --------- | -------------------- | ----------------------------- | -------------------------------------- |
| Standard  | `.film-name a`, `h1` | `.server-notice b`, `.ep-cur` | `.film-poster img`, `.anime-cover img` |
| Iframe    | Parent page          | Iframe page                   | Parent page                            |
| Kaa.lt    | `.v-card__title`     | Path regex `/ep-(\d+)/`       | `.v-image__image`                      |

---

## Debugging Scrapers

```typescript
// In content script, add temporary logging:
console.log("[scraper] Metadata:", meta);
console.log("[scraper] Progress:", stats);

// Or use logger (respects globalThis.enable_logs):
logger.log("[scraper] Metadata:", meta);
```

---

_Reference: See `src/domains/scraper/sites/` for all 14 implementations._

````

### `.claude/skills/discord-gateway/SKILL.md`
```markdown
# Discord Gateway Skill

> Guidance for Discord Gateway v10 WebSocket + OAuth PKCE + Rich Presence.

---

## Gateway v10 WebSocket Protocol

### Connection Flow

````

1. Connect: wss://gateway.discord.gg/?v=10&encoding=json
2. Receive OP 10 (Hello) → heartbeat_interval
3. Start heartbeat (OP 1) every interval
4. Send OP 2 (Identify) with Bearer token + properties
5. Receive OP 0 (Dispatch) → READY (seq, session_id)
6. Send presence updates via OP 3
7. Handle OP 7 (Reconnect), OP 9 (Invalid Session), Close 4004
````

### OP Codes

| Code | Name            | Direction       | Purpose              |
| ---- | --------------- | --------------- | -------------------- |
| 0    | Dispatch        | Server → Client | Events (READY, etc.) |
| 1    | Heartbeat       | Client → Server | Keep alive (d: seq)  |
| 2    | Identify        | Client → Server | Authenticate         |
| 3    | Presence Update | Client → Server | Set activity         |
| 7    | Reconnect       | Server → Client | Graceful reconnect   |
| 9    | Invalid Session | Server → Client | Re-identify required |
| 10   | Hello           | Server → Client | Heartbeat interval   |
| 11   | Heartbeat ACK   | Server → Client | Heartbeat confirmed  |

### Close Codes

| Code | Meaning         | Action                     |
| ---- | --------------- | -------------------------- |
| 4004 | Token expired   | Refresh token → reconnect  |
| 4009 | Invalid session | Clear token → full re-auth |
| 4011 | Rate limited    | Backoff → reconnect        |

---

## Implementation (`src/domains/discord/gateway.ts`)

### DiscordGateway Class

```typescript
class DiscordGateway {
    private ws: WebSocket | null = null;
    private token: string | null = null;
    private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
    private isReady = false;
    private presenceQueue: Promise<void> = Promise.resolve();
    private lastSentPresenceJson: string | null = null; // Deduplication

    async connect() {
        /* ... */
    }
    setActivity(state: ActivityPayload): Promise<void> {
        /* ... */
    }
    disconnect() {
        /* ... */
    }
    isConnected(): boolean {
        /* ... */
    }
}
````

### Presence Queue (Sequential, Deduplicated)

```typescript
public setActivity(state: ActivityPayload): Promise<void> {
  this.cachedActivity = state;
  const next = this.presenceQueue.then(() => this.processSetActivity(state));
  this.presenceQueue = next.catch(() => {});
  return next;
}
```

### Duplicate Detection

```typescript
const serializedPayload = JSON.stringify(payload);
if (this.lastSentPresenceJson === serializedPayload) {
  return; // Skip identical payload
}
this.lastSentPresenceJson = serializedPayload;
```

---

## Activity Payload (v3.0.0)

### Structure

```typescript
interface ActivityPayload {
    type: "WATCHING" | "PAUSED" | "STOPPED";
    title: string;
    episode: string;
    episodeName?: string;
    coverUrl: string;
    currentMs: number;
    durationMs: number;
    isPaused: boolean;
}
```

### Discord-Rich-Presence Mapping

```typescript
const payload = {
    op: 3,
    d: {
        since: null,
        activities: isStopped
            ? []
            : [
                  {
                      name: "Anime",
                      type: 3, // Streaming
                      application_id: APPLICATION_ID,
                      details: title, // Anime title
                      state: `${episode}${episodeName ? `: ${episodeName}` : ""}`.slice(
                          0,
                          128,
                      ),
                      timestamps: { start, end }, // Only if playing + progress bar enabled
                      assets: {
                          large_image: coverUrl
                              ? `mp:${external_asset_path}`
                              : "default_cover",
                          large_text: title,
                          small_image: isPaused ? "pause" : "play",
                          small_text: isPaused ? "paused" : "playing",
                      },
                  },
              ],
        status: "online",
        afk: false,
    },
};
```

### Privacy Mode (`Go Incognito`)

```typescript
if (privacyEnabled) {
    gateway.setActivity({
        type: currentAnimeState.isPaused ? "PAUSED" : "WATCHING",
        title: "Anime",
        episode: "Private Session",
        coverUrl: "",
        currentMs: 0,
        durationMs: 0,
        isPaused: currentAnimeState.isPaused,
    });
}
```

---

## OAuth2 PKCE (`src/domains/discord/auth.ts`)

### Scopes

- `openid`
- `sdk.social_layer_presence`

### Flow (Desktop)

```typescript
// 1. Generate code_verifier (32 bytes) + code_challenge (SHA256)
// 2. Store verifier in storage.local
// 3. browser.identity.launchWebAuthFlow({ url: authUrl, interactive: true })
// 4. Receive redirect with code
// 5. Exchange code for tokens (POST /oauth2/token with code_verifier)
// 6. Store access_token, refresh_token, expires_at
```

### Flow (Mobile)

```typescript
// 1. Same PKCE generation
// 2. browser.tabs.create({ url: authUrl with MOBILE_REDIRECT_URI })
// 3. User completes on anikehai.vercel.app/auth
// 4. Tab listener catches redirect → processLocalhostRedirect()
// 5. Exchange code → store tokens
```

### Token Refresh

```typescript
// Auto-refresh 5 min before expiry
// In-flight deduplication (single refresh at a time)
```

---

## External Assets (`src/domains/discord/assets.ts`)

### Registration

```typescript
async function registerExternalAsset(url: string): Promise<string | null> {
    const res = await fetch(
        `https://discord.com/api/v10/applications/${APPLICATION_ID}/external-assets`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ urls: [url] }),
        },
    );
    return data?.[0]?.external_asset_path ? `mp:${path}` : null;
}
```

### Caching

```typescript
const assetCache = new Map<string, string>(); // coverUrl → mp:path
// In-memory only (MV3 worker restarts clear it)
// Fallback: getAppAssetId("default_cover")
```

### App Assets (Static)

```typescript
// Fetched once from /oauth2/applications/{id}/assets
// "default_cover", "play", "pause" → cached in appAssetIds Map
```

---

## Common Tasks

### Modify Presence Payload

1. Edit `processSetActivity()` in `gateway.ts`
2. Respect `showEpisodeTitle`, `showProgressBar`, `titleAsActivityName` settings
3. Test in Discord: User Settings → Registered Applications → AniKehai → Rich Presence

### Debug Gateway

```typescript
// Enable globalThis.enable_logs = true in console
// Logs: [Gateway] Connected, [Gateway] Sending presence payload, etc.
```

---

## Error Handling

| Error                  | Handling                                   |
| ---------------------- | ------------------------------------------ |
| WebSocket close 4004   | Refresh token → reconnect                  |
| WebSocket close 4009   | Clear token → prompt re-auth               |
| OP 9 (Invalid Session) | Clear token → full reconnect               |
| OP 7 (Reconnect)       | Disconnect → connect()                     |
| setActivity fails      | Log, queue continues, retry on next update |

---

_Reference: Discord Gateway docs at https://discord.com/developers/docs/topics/gateway_

````

### `.claude/skills/ui-design-system/SKILL.md`
```markdown
# UI Design System Skill

> Guidance for the AniKehai design system: tokens, components, motion, and patterns.

---

## Token Reference (Single Source of Truth)

### CSS Custom Properties (`src/shared/ui/style.css` + global CSS)

```css
:root {
    /* Core */
    --bg-canvas: #0b0b14;
    --bg-surface: #15151f;
    --bg-elevated: #1c1c2a;
    --text-primary: #edebf5;
    --text-secondary: #8b8aa3;
    --accent-primary: #22d3ee; /* cyan */
    --accent-secondary: #7c5cff; /* dusk */
    --border-subtle: #ffffff1a; /* white/10 */
    --color-amber: #ffb454;

    /* State */
    --color-success: #22c55e;
    --color-warning: #f59e0b;
    --color-error: #ef4444;
    --color-info: #3b82f6;

    /* Typography */
    --font-sans: "Inter", system-ui, sans-serif;
    --font-mono: "JetBrains Mono", monospace;

    /* Spacing (4px base) */
    --space-1: 4px;
    --space-2: 8px;
    --space-3: 12px;
    --space-4: 16px;
    --space-5: 20px;
    --space-6: 24px;
    --space-8: 32px;

    /* Radius */
    --radius-sm: 8px;
    --radius-md: 12px;
    --radius-lg: 16px;
    --radius-xl: 20px;

    /* Motion */
    --duration-fast: 150ms;
    --duration-normal: 220ms;
    --duration-slow: 300ms;
}
````

### Tailwind `@theme` Mapping (`style.css`)

```css
@theme {
    --color-void: var(--bg-canvas);
    --color-panel: var(--bg-surface);
    --color-panel-2: var(--bg-elevated);
    --color-ink: var(--text-primary);
    --color-muted: var(--text-secondary);
    --color-cyan: var(--accent-primary);
    --color-dusk: var(--accent-secondary);
    --color-amber: var(--color-amber);
    --font-sans: var(--font-sans);
}
```

### Usage in Components

```tsx
// ✅ Good — Semantic tokens
<div className="bg-panel text-ink border-white/10 rounded-2xl px-4 py-3" />

// ✅ Good — CSS variables for dynamic values
<div style={{ width: `${percent}%` }} className="bg-cyan h-1 rounded-full" />

// ❌ Bad — Raw colors
<div className="bg-[#15151f] text-[#edebf5]" />
```

---

## Component Library

### 1. Panel (Base Container)

```tsx
<div className="rounded-2xl border border-white/10 bg-panel-2/60 px-3.5 py-3">
    {children}
</div>;
```
Variants:

- `hover:border-dusk/40 transition-colors cursor-pointer` — Interactive
- `bg-panel/50` — Subtle

### 2. ToggleSwitch

```tsx
<motion.button
    whileTap={{ scale: 0.95 }}
    onClick={onChange}
    className={cn(
        "relative h-6 w-11 rounded-full transition-colors",
        checked ? "bg-cyan" : "bg-white/10",
    )}
    aria-pressed={checked}
    aria-label={label}
>
    <motion.span
        animate={{ x: checked ? 24 : 2 }}
        className="h-5 w-5 rounded-full bg-white shadow-lg"
    />
</motion.button>;
```

### 3. StatusBadge

```tsx
const variants = {
    live: "bg-green-500/20 text-green-400 border-green-500/30",
    connecting: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    offline: "bg-white/5 text-muted border-white/10",
};
<span
    className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium",
        variants[state],
    )}
>
    {state === "live" && (
        <span className="relative h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
    )}
    {label}
</span>;
```

### 4. Select (Styled Native)

```tsx
<select className="w-10 h-6 rounded-lg border border-white/10 bg-panel/50 px-2 text-[12px] font-mono text-ink focus:outline-none focus:ring-1 focus:ring-cyan/50 appearance-none cursor-pointer py-1 leading-normal">
    {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
            {opt.label}
        </option>
    ))}
</select>;
```

### 5. LinkButton (External)

```tsx
<a
    href={url}
    target="_blank"
    rel="noreferrer"
    className="flex items-center justify-between rounded-2xl border border-white/10 bg-panel-2/60 px-3.5 py-2.5 text-[12.5px] font-medium text-ink transition-colors hover:border-dusk/40"
>
    <span className="flex items-center gap-2">
        <Icon size={15} className="text-dusk" />
        {label}
    </span>
    <ExternalLink size={13} className="text-muted" />
</a>;
```

### 6. DestructiveButton

```tsx
<motion.button
    whileTap={{ scale: 0.95 }}
    className="flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-[11px] font-medium text-red-500 transition-colors hover:bg-red-500/20 shrink-0"
>
    <Icon size={12} />
    {label}
</motion.button>;
```

### 7. InkDivider

```tsx
<div className="relative h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />;
```

### 8. Avatar Fallback

```tsx
<div className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-cyan-500/20 to-purple-500/20 ring-2 ring-white/10 text-cyan shrink-0">
    {initials ? (
        <span className="text-base font-semibold">{initials}</span>
    ) : (
        <User size={20} strokeWidth={2} />
    )}
</div>;
```

---

## Motion Patterns (`motion/react`)

### Page Transition (Home ↔ Settings)

```tsx
<AnimatePresence mode="wait" initial={false}>
    {view === "home" ? (
        <motion.div
            key="home"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
        />
    ) : (
        <motion.div
            key="settings"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
        />
    )}
</AnimatePresence>;
```

### List Item (Now Playing Card)

```tsx
<AnimatePresence mode="wait">
    <motion.div
        key={uniqueKey}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
    />
</AnimatePresence>;
```

### Spinner

```tsx
<motion.div
    className="h-8 w-8 rounded-full border-2 border-white/10 border-t-cyan"
    animate={{ rotate: 360 }}
    transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
/>;
```

### Tap Feedback (Buttons)

```tsx
<motion.button whileTap={{ scale: 0.95 }} onClick={handler} />;
```

---

## Layout Patterns

### Popup Shell (`AppShell.tsx`)

```tsx
<div className="flex min-h-115 flex-col pb-4">
  <Header state={connectionState} view={view} onToggleSettings={...} />
  <InkDivider className="mt-2 px-5" />
  <div className="relative mt-4 flex flex-col overflow-hidden px-5">
    <AnimatePresence>...</AnimatePresence>
  </div>
  <div className="mt-auto pt-6 text-center text-[10.5px] text-muted/70">
    AniKehai · v{version}
  </div>
</div>
```

### Home View

```tsx
<div className="flex flex-1 flex-col justify-center pt-2">
  {currentAnime ? <NowPlayingCard /> : <IdlePanel />}
  <div className="mt-4 flex flex-col gap-3">
    <ToggleSwitch ... />
    <ToggleSwitch ... />
  </div>
</div>
```

### NowPlayingCard

- Cover: `h-28 w-20` (112x160), `rounded-xl`, `object-cover`
- Title: `text-[13px] font-bold line-clamp-2`
- Episode: `text-[11px] text-muted line-clamp-2`
- Status Pill: `rounded-full bg-black/55 px-2.5 py-1 backdrop-blur-sm`

### IdlePanel

- Ghost icon 26px, muted
- "Nothing's playing" 13px medium
- Description 11px muted, `max-w-55`, centered

---

## Welcome & Changelog Pages

### Global CSS Import

```html
<!-- welcome.html / changelog.html -->
<link rel="stylesheet" href="/global.css" />
```

### Page Container

```tsx
<div className="min-h-screen bg-void text-ink font-sans flex flex-col">
    <main className="flex-1 max-w-md mx-auto w-full px-5 py-10">{content}</main>
</div>;
```

### Step Wizard (Welcome)

- Progress: 2 steps, cyan/dusk gradient line
- Card: Panel-2, `rounded-2xl`, `p-6`
- Primary CTA: Full width, `h-11`, `bg-cyan`, `text-void`, `font-medium`

### Changelog Entry

```tsx
<div className="rounded-xl bg-panel-2/60 p-4 gap-3">
    <div className="flex items-baseline gap-2">
        <h3 className="text-[13px] font-bold text-ink">{title}</h3>
        <time className="text-[11px] text-muted">{date}</time>
    </div>
    <ul className="text-[11px] text-muted/80 space-y-1.5">
        {changes.map((c) => (
            <li key={c}>• {c}</li>
        ))}
    </ul>
</div>;
```

---

## Accessibility

### Focus Styles

```tsx
focus:outline-none focus:ring-2 focus:ring-cyan/50 focus:ring-offset-2 focus:ring-offset-void
```

### Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
    }
}
```

### ARIA

- Icon-only buttons: `aria-label="..."`
- Toggle switches: `role="switch" aria-checked={checked}`
- Avatar fallback: `role="img" aria-label="..."`

---

## Dark Mode Only

```css
html,
body {
    color-scheme: dark;
}
/* No light mode tokens — all optimized for dark */
```

---

## Adding New Components

1. Create in `src/shared/ui/components/` or `src/entrypoints/popup/components/`
2. Use only semantic tokens (`bg-panel`, `text-ink`, `border-white/10`, etc.)
3. Use `motion/react` for animations
4. Export from barrel file
5. Document in this skill file

---

_Reference: See `DESIGN.md` for full specification. See `src/shared/ui/style.css` for token definitions._

````

### `.claude/skills/backend-api-contract/SKILL.md`
```markdown
# Backend API Contract Skill

> Guidance for the external Supabase + Vercel backend API (separate repository).

---

## Repository Separation

| This Repo (Extension)               | Backend Repo (Separate)                  |
| ----------------------------------- | ---------------------------------------- |
| Browser extension only              | Supabase PostgreSQL + Vercel Functions   |
| No backend code                     | Serves extension + `anikehai.vercel.app` |
| Communicates via `WXT_API_BASE_URL` | Owns database, auth, API                 |

---

## Extension → Backend Integration

### Base URL

```typescript
// src/shared/api/client.ts
const API_BASE = import.meta.env.WXT_API_BASE_URL; // e.g., "https://api.anikehai.vercel.app"
````

### Offline Resilience (Mandatory)

```typescript
async function safeApiCall<T>(fn: () => Promise<T>): Promise<T | null> {
    if (!API_BASE) return null; // Unset → skip silently
    try {
        return await fn();
    } catch (e) {
        logger.warn("[api] Call failed, continuing offline:", e);
        return null; // Core Discord RP must work 100%
    }
}
```

### Auth Flow

1. Extension completes Discord OAuth PKCE
2. Extension calls `POST /api/auth/session` with Discord `access_token`
3. Backend returns JWT + `isServerMember`
4. Extension stores JWT in `storage.local` (`backend_jwt`)
5. Subsequent calls: `Authorization: Bearer <JWT>`

---

## API Endpoints (Summary)

| Endpoint                          | Auth | Purpose                                       |
| --------------------------------- | ---- | --------------------------------------------- |
| `POST /api/auth/session`          | None | Verify Discord user + server membership → JWT |
| `POST /api/leaderboard/heartbeat` | JWT  | Increment watch-time (rate-limited)           |
| `GET /api/leaderboard/weekly`     | None | Public leaderboard for landing page/bot       |
| `POST /api/telemetry/ingest`      | None | Anonymous events + error aggregates           |
| `GET /api/changelog`              | None | Published release notes (cached)              |

---

## CORS Configuration

```json
// vercel.json
{
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        { "key": "Access-Control-Allow-Origin", "value": "*" },
        { "key": "Access-Control-Allow-Methods", "value": "GET,POST,OPTIONS" },
        { "key": "Access-Control-Allow-Headers", "value": "Content-Type, Authorization" }
      ]
    }
  ]
}
```
> Extension origins (`chrome-extension://`, `moz-extension://`) are opaque. Use `*` for credential-less requests.

---

## Supabase Schema (Key Tables)

### `leaderboard_users`

```sql
discord_id (PK), username, display_name, avatar_hash, opt_in, is_server_member, last_verified_at, created_at
```

### `weekly_watch_stats`

```sql
(discord_id, week_start_utc) PK, total_seconds, episodes_watched, updated_at
-- RPC: record_watch_heartbeat(discord_id, seconds, week_start_utc) — clamps to 300s max
```

### `telemetry_events`

```sql
id (UUID), event_type, site_key, country_code, utc_hour, browser, ext_version, created_at
-- country_code from x-vercel-ip-country (never store raw IP)
```

### `error_aggregates`

```sql
fingerprint (PK), entrypoint, site_key, action, message, stack_sample, ext_version, occurrence_count, first_seen_at, last_seen_at
-- RPC: upsert_error_aggregate(...) — increments count on conflict
```

### `changelogs`

```sql
version (PK), title, released_at, summary, changes (JSONB), published
```

### RLS Policies

- Public read: published changelogs, weekly stats, opted-in server members
- Service role (Vercel): full write access
- No public read: telemetry, errors

---

## Extension Client Implementation

### `src/shared/api/client.ts`

```typescript
// Typed HTTP client with:
// - Base URL from WXT_API_BASE_URL
// - Offline resilience (null return on failure)
// - Auth header injection (JWT from storage)
// - Request/response types matching backend
```

### `src/domains/leaderboard/client.ts`

```typescript
// POST /api/auth/session (Discord token → JWT)
// POST /api/leaderboard/heartbeat (JWT + seconds + week)
// GET /api/leaderboard/weekly (public)
```

### `src/domains/leaderboard/heartbeat.ts`

```typescript
// browser.alarms every 60s
// Fires only when: leaderboardOptIn && isServerMember && activityEnabled && !privacyEnabled && leaseHeld
```

### `src/domains/telemetry/client.ts`

```typescript
// POST /api/telemetry/ingest (batched events + errors)
// Derives country_code from x-vercel-ip-country (handled by Vercel)
```

---

## Environment Variables (Vercel)

| Variable                    | Description                                 |
| --------------------------- | ------------------------------------------- |
| `SUPABASE_URL`              | Supabase project URL                        |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (bypasses RLS)             |
| `DISCORD_CLIENT_ID`         | Discord Application ID                      |
| `DISCORD_CLIENT_SECRET`     | Discord Application Secret                  |
| `DISCORD_GUILD_ID`          | AniKehai Discord Server ID                  |
| `DISCORD_BOT_TOKEN`         | Bot token for guild membership check        |
| `JWT_SECRET`                | HS256 secret for session JWTs (32+ chars)   |
| `ALLOWED_ORIGINS`           | Comma-separated origins for CORS validation |

---

## Free Tier Limits & Mitigations

| Resource         | Limit         | v3.0.0 Estimate                        | Mitigation                   |
| ---------------- | ------------- | -------------------------------------- | ---------------------------- |
| Supabase API req | 50k/mo        | Leaderboard: 21.6M (500 users × 1/min) | **Batch to 5 min** = 4.3M/mo |
| Vercel Function  | 100 GB-hrs    | ~5M invocations                        | OK                           |
| Supabase DB      | 500 MB        | ~50 MB                                 | OK                           |
| Bandwidth        | 5 GB + 100 GB | ~1 GB                                  | OK                           |

---

## Deployment Checklist (Backend Repo)

- [ ] Create Supabase project → run `001_v3_init.sql`
- [ ] Create Vercel project → connect GitHub
- [ ] Add all env vars in Vercel
- [ ] Deploy → verify `/api/changelog` returns `[]`
- [ ] Insert test changelog
- [ ] Test CORS with extension origin
- [ ] Set `WXT_API_BASE_URL` in extension `.env`
- [ ] Test full flow: OAuth → `/auth/session` → JWT → `/leaderboard/heartbeat`

---

## Testing Endpoints Locally

```bash
# Auth session
curl -X POST https://api.anikehai.vercel.app/api/auth/session \
  -H "Content-Type: application/json" \
  -d '{"access_token": "discord_oauth_token"}'

# Leaderboard heartbeat (with JWT)
curl -X POST https://api.anikehai.vercel.app/api/leaderboard/heartbeat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT>" \
  -d '{"seconds": 60, "week_start_utc": "2026-12-01"}'

# Weekly leaderboard
curl https://api.anikehai.vercel.app/api/leaderboard/weekly

# Telemetry
curl -X POST https://api.anikehai.vercel.app/api/telemetry/ingest \
  -H "Content-Type: application/json" \
  -d '{"events": [...], "errors": [...]}'

# Changelog
curl https://api.anikehai.vercel.app/api/changelog
```

---

_Reference: Full specification in `BACKEND_API_SPEC.md` including complete SQL migration and endpoint details._

````

### `v3_PLAN.md`
```markdown
# AniKehai v3.0.0 — Micro-Phase Roadmap

> **Rule:** Execute ONE micro-phase at a time. Run `bun run validate` after each. Mark complete with `- [x] ~~Task~~`. Never delete.

---

## Actual Architecture & Deviations (Phases 1–9)

> This section documents what was actually implemented vs. the original plan. Upcoming phases must build against these real modules, storage keys, and behaviors.

### Manifest & Permissions (Phase 2)

- **No `optional_host_permissions: ["*://*/*"]`** — Custom mirror domains feature was dropped. `wxt.config.ts` only declares explicit host permissions for Discord, AniList, and discovered site matches.
- **Firefox telemetry declaration present** — `data_collection_permissions.optional: ["technicalAndInteraction"]` in `browser_specific_settings.gecko`.
- **No Sentry host permission** — `https://*.sentry.io/*` was never added (Sentry removed entirely).

### Storage (Phase 3)

- **All settings use `storage.defineItem` wrappers** (not direct `browser.storage.local`).
- **Local items actually implemented:** `activityEnabled`, `checkActivityInterval`, `disabledSites`, `leaderboardOptIn`, `privacyEnabled`, `resetActivityTimeout`, `showEpisodeTitle`, `showProgressBar`, `telemetryEnabled`, `titleAsActivityName`.
- **Dropped/never created:** `discordToken`, `discordUser`, `customDomains`, `lastSeenVersion`, `oauthVerifier`, `authError`, `enableLogs` — these use direct `browser.storage.local` access in background (see `lifecycle.ts`, `messages.ts`).
- **Session items:** `contentScriptsInjected` (marker for reinjection deduplication), `currentAnimeState` (reactive anime state for popup). **No `sessionLease`** — multi-tab lease engine was not built.
- **No legacy v2.9.3 migration logic** — not needed for clean alpha.

### Domain Migration (Phase 4)

- **Discord domain:** `auth.ts`, `gateway.ts`, `assets.ts` moved to `src/domains/discord/`. **No `activity-buttons.ts`** — activity buttons feature dropped.
- **AniList domain:** `api.ts` → `src/domains/anilist/api.ts`, plus `cache.ts` and `fallback.ts` for cover caching/fallback.

### Customization Domain (Phase 5) — **Heavily Scoped Down**

- **Only re-exports settings from `shared/storage`** (`settings.ts`).
- **Dropped:** `customDomains`, `showSiteName`, `showActivityButtons`, `domain-registry.ts` (dynamic content script registration), `permissions.ts` (origin permission requests).
- **UI impact:** No "Custom Mirror Domains" section in SettingsView; no "Show Site Name" or "Show Activity Buttons" toggles.

### Playback Domain (Phase 6) — **Single-Session Model Replaces Lease Engine**

- **No `lease-manager.ts`**, no `hooks.ts`, no `sessionLease` storage item.
- **Actual implementation:** In-memory `InternalAnimeState` in `src/domains/playback/state.ts` tracks one active session (title, episode, cover, progress, `siteKey`, `tabId`, `pageUrl`).
- **Session persistence:** `currentAnimeState` (session storage item) mirrors resolved state for popup reactivity.
- **Tab coordination:** `listeners.ts` uses `tabs.onRemoved` (clears presence if tracked tab closes) and `tabs.onActivated` (starts reset timeout when switching away from tracked tab).
- **Active-session guard in `handleInfoUpdate`:** Rejects updates from inactive tabs **only when another tab already holds an active session** (not a full priority queue).
- **Hysteresis:** Simple timeout (`resetActivityTimeout`, default 10s) via `activityTimeout` in `background/state.ts` — no 2.5s sustained-priority logic.

### Scraper & Content Script (Phase 7)

- **Auto-loader in `src/domains/scraper/config.ts`** (was `extractor.ts` in plan) — uses `import.meta.glob` for zero-config site discovery.
- **Content script (`content.ts`):**
    - SPA navigation via `wxt:locationchange` (WXT) — **no `MutationObserver` fallback**.
    - Reactive interval polling via `checkActivityInterval.watch()`.
    - Instance handover via `CLEANUP_KEY` Symbol to tear down previous content script instance on reload.
    - `isContextValid()` guards all runtime messaging to prevent errors after context invalidation.
    - **No `BroadcastChannel` cross-frame coordination** — main frame and iframe both send `INFO_UPDATE`/`TIME_UPDATE` directly; background deduplicates by `tabId`.

### Background Orchestrator (Phase 8)

- **`lifecycle.ts`** currently opens `/popup.html` on both `install` and `update` (placeholder until `welcome.html`/`changelog.html` exist in Phase 10).
- **`listeners.ts`** has tab listeners (mobile redirect removed; only tab close/activation for presence management).
- **`state.ts`** holds gateway instance, settings state, and all presence logic (`publishPresence`, `clearPresence`, `handleInfoUpdate`, `handleTimeUpdate`, `handleStopped`).
- **No `browser.alarms` for lease cleanup** — not needed without lease engine. Alarms permission retained for future leaderboard heartbeat.

### Popup UI (Phase 9)

- **Fully reactive via `storage.defineItem(...).watch()`** — no polling.
- **SettingsView sections:**
    1. **Presence Customization:** Show Episode Title, Show Progress Bar, Anime Title as Activity (`titleAsActivityName`).
    2. **Site Controls:** Per-site enable/disable toggles (from `strategies` array).
    3. **Leaderboard:** Opt-in toggle (default `false`).
    4. **Diagnostics:** Anonymous Usage & Crash Diagnostics opt-out toggle (default `true`).
    5. **Advanced:** Clear Status After (`resetActivityTimeout`), Update Status Every (`checkActivityInterval`).
- **No** Custom Mirror Domains, Show Site Name, Show Activity Buttons sections.

---

## Micro-Phase 1 — Session Memory, Plan & AI Tooling

- [x] ~~Create `CLAUDE.md` with `@v3_PLAN.md` & `@AGENTS.md` imports, bun-only rule, strikethrough rule, non-null assertion ban, lint/typecheck gate~~
- [x] ~~Create `v3_PLAN.md` (this file) with 12 micro-phases and granular subtasks~~
- [x] ~~Create `AGENTS.md` (architectural invariants, coding standards, tooling rules)~~
- [x] ~~Create `DESIGN.md` (semantic CSS tokens, typography, motion, UI patterns)~~
- [x] ~~Create `BACKEND_API_SPEC.md` (Supabase SQL, Vercel endpoints, CORS, env vars)~~
- [x] ~~Create `.claude/skills/wxt-extension/SKILL.md`~~
- [x] ~~Create `.claude/skills/site-scraper/SKILL.md`~~
- [x] ~~Create `.claude/skills/discord-gateway/SKILL.md`~~
- [x] ~~Create `.claude/skills/ui-design-system/SKILL.md`~~
- [x] ~~Create `.claude/skills/backend-api-contract/SKILL.md`~~
- [x] ~~**Verification Gate:** `bun run lint && bun run typecheck` ✅~~

---

## Micro-Phase 2 — Manifest & Build Configuration

- [x] ~~Update `wxt.config.ts`:~~
    - [x] ~~Add `alarms` permission~~
    - [x] ~~**DROPPED:** `optional_host_permissions: ["*://*/*"]` for custom mirror domains~~
    - [x] ~~Add Firefox `browser_specific_settings.gecko.data_collection_permissions` with `telemetry` declared~~
    - [x] ~~Keep Chrome `key`, `identity` permission~~
    - [x] ~~Verify `host_permissions` includes Discord, AniList, and extracted site matches (**no Sentry**)~~
- [x] ~~Verify multi-browser build configs (`chrome`, `firefox`, `edge`) in `package.json` scripts~~
- [x] ~~**Verification Gate:** `bun run lint && bun run typecheck && bun run build:chrome && bun run build:firefox && bun run build:edge` ✅~~

---

## Micro-Phase 3 — Typed Storage & Theme Tokens

- [x] ~~Create `src/shared/storage/` with `wxt/utils/storage` items:~~
    - [x] ~~`local` items: `activityEnabled`, `privacyEnabled`, `resetActivityTimeout`, `checkActivityInterval`, `disabledSites`, `leaderboardOptIn`, `telemetryEnabled`, `showEpisodeTitle`, `showProgressBar`, `titleAsActivityName`~~
    - [x] ~~**DROPPED:** `discordToken`, `discordUser`, `customDomains`, `lastSeenVersion`, `oauthVerifier`, `authError`, `enableLogs` (use direct `browser.storage.local` in background)~~
    - [x] ~~`session` items: `contentScriptsInjected` (reinjection marker), `currentAnimeState` (reactive anime state for popup)~~
    - [x] ~~**DROPPED:** `sessionLease` (multi-tab lease engine not built)~~
    - [x] ~~`.watch()` reactive subscriptions for all settings~~
- [x] ~~Refactor `src/shared/ui/style.css` to semantic CSS custom properties:~~
    - [x] ~~`--bg-canvas: #0b0b14` (void)~~
    - [x] ~~`--bg-surface: #15151f` (panel)~~
    - [x] ~~`--bg-elevated: #1c1c2a` (panel-2)~~
    - [x] ~~`--text-primary: #edebf5` (ink)~~
    - [x] ~~`--text-secondary: #8b8aa3` (muted)~~
    - [x] ~~`--accent-primary: #22d3ee` (cyan)~~
    - [x] ~~`--accent-secondary: #7c5cff` (dusk)~~
    - [x] ~~`--border-subtle: #ffffff1a` (white/10)~~
    - [x] ~~`--font-sans: "Inter", system-ui, sans-serif`~~
    - [x] ~~`--color-amber: #ffb454`~~
- [x] ~~Create shared global CSS file imported by `popup`, `welcome`, `changelog`~~
- [x] ~~**Verification Gate:** `bun run lint && bun run typecheck` ✅~~

---

## Micro-Phase 4 — Domain Migration (`discord` & `anilist`)

- [x] ~~Move `src/core/discord/` → `src/domains/discord/`:
    - [x] ~~`auth.ts` → `src/domains/discord/auth.ts` (OAuth PKCE, token refresh, user fetch)~~
    - [x] ~~`gateway.ts` → `src/domains/discord/gateway.ts` (WebSocket v10, presence queue)~~
    - [x] ~~`assets.ts` → `src/domains/discord/assets.ts` (external assets + app asset fallback)~~
    - [x] ~~**DROPPED:** `activity-buttons.ts` (activity buttons feature removed)~~
    - [x] ~~Clean barrel exports in `src/domains/discord/index.ts`~~
- [x] ~~Move `src/core/anilist/` → `src/domains/anilist/`:
    - [x] ~~`api.ts` → `src/domains/anilist/api.ts` (fetch by ID + by title)~~
    - [x] ~~Add `cache.ts` for persistent cover caching in `storage.local`~~
    - [x] ~~Add `fallback.ts` for universal cover fallback logic~~
    - [x] ~~Clean barrel exports in `src/domains/anilist/index.ts`~~
- [x] ~~Update all imports across codebase to new paths~~
- [x] ~~**Verification Gate:** `bun run lint && bun run typecheck` ✅~~

---

## Micro-Phase 5 — Presence Customization & Domain Overrides Store

- [x] ~~Create `src/domains/customization/`:
    - [x] ~~`settings.ts` — Re-exports from `shared/storage`: `disabledSites`, `showEpisodeTitle`, `showProgressBar`, `titleAsActivityName`~~
    - [x] ~~**DROPPED:** `showSiteName`, `showActivityButtons`, `customDomains` storage items~~
    - [x] ~~**DROPPED:** `domain-registry.ts` (`browser.scripting.registerContentScripts` for dynamic custom mirror domains)~~
    - [x] ~~**DROPPED:** `permissions.ts` (`browser.permissions.request({ origins })` helper)~~
    - [x] ~~Clean barrel exports in `src/domains/customization/index.ts`~~
- [x] ~~**Verification Gate:** `bun run lint && bun run typecheck` ✅~~

---

## Micro-Phase 6 — Multi-Tab & PiP Session Lease Engine → **Single-Session Model**

> **Plan called for a multi-candidate lease manager with hysteresis. Actual implementation uses a simpler in-memory single-session model with tab-close/activation guards.**

- [x] ~~Create `src/domains/playback/`:
    - [x] ~~**DROPPED:** `lease-manager.ts` — `storage.session`-backed Single-Active-Session Lease Manager with candidate tracking, priority rules, 2.5s hysteresis, MV3 restart persistence~~
    - [x] ~~`state.ts` — **Implemented as in-memory `InternalAnimeState`** with `updateAnimeMetadata`, `updateProgressStats`, `evaluateDiscordUpdate`, `commitBroadcast`, `getCurrentState`, `getRawState`, `hasActiveSession`, `clearAnimeState`~~
    - [x] ~~**DROPPED:** `hooks.ts` — `useSessionLease()` for background coordination~~
    - [x] ~~Clean barrel exports in `src/domains/playback/index.ts`~~
- [x] ~~Remove `!sender.tab?.active` guard in `messages.ts` (PiP/secondary monitor support) — **replaced by active-session tab guard in `state.ts:handleInfoUpdate`**~~
- [x] ~~**Verification Gate:** `bun run lint && bun run typecheck` ✅~~

---

## Micro-Phase 7 — SPA-Aware Scraper & Universal Cover Fallback

- [x] ~~Move `src/scraper/` → `src/domains/scraper/`:
    - [x] ~~**RENAMED:** `extractor.ts` → `config.ts` (zero-config auto-loader via `import.meta.glob`)~~
    - [x] ~~`parser.ts` → `src/domains/scraper/parser.ts`~~
    - [x] ~~`sites/` → `src/domains/scraper/sites/` (all 14 strategies)~~
    - [x] ~~Auto-discover all `./sites/*.ts` files (excluding `index.ts`, `*.test.ts`)~~
    - [x] ~~Derive canonical `key` from filename (e.g., `hianime.ts` → `"hianime"`)~~
    - [x] ~~Support optional `displayName` on `AnimeSite` for UI~~
    - [x] ~~Export `strategies: AnimeSite[]` (deterministic order) and `strategyByKey: Record<string, AnimeSite>`~~
    - [x] ~~Works in both `wxt.config.ts` (Bun/Node config time) and Vite runtime bundle~~
- [x] ~~Upgrade `content.ts`:~~
    - [x] ~~Listen to WXT `wxt:locationchange` for SPA navigation~~
    - [x] ~~**DROPPED:** Debounced `MutationObserver` (300ms) on main frame~~
    - [x] ~~Fix `check_activity_interval`: read from storage reactively, not hardcoded constant~~
    - [x] ~~Respect `disabledSites` — short-circuit immediately~~
    - [x] ~~**DROPPED:** `BroadcastChannel` coordination (main frame = metadata authority, iframe = time authority) — both frames send directly; background deduplicates by `tabId`~~
    - [x] ~~Instance handover via `CLEANUP_KEY` Symbol; `isContextValid()` guards~~
- [x] ~~Wire universal AniList cover fallback:~~
    - [x] ~~When site strategy returns no `coverUrl` or sanitization rejects, call `fetchAniListCoverByTitle` in background~~
    - [x] ~~Update `sanitizeCoverUrl` allowlists cleanly~~
- [x] ~~**Verification Gate:** `bun run lint && bun run typecheck` ✅~~

---

## Micro-Phase 8 — Background Orchestrator & Lifecycle

- [x] ~~Refactor `src/entrypoints/background/`:
    - [x] ~~`index.ts` — Thin orchestrator wiring:
        - [x] ~~`storage.session` **`currentAnimeState`** hydration on startup (not `sessionLease`)~~
        - [x] ~~`browser.alarms` permission retained (for future leaderboard heartbeat; no lease cleanup)~~
        - [x] ~~**DROPPED:** Dynamic custom-domain registration via `customization/domain-registry`~~
        - [x] ~~Discord Gateway connection management~~
    - [x] ~~`lifecycle.ts` — Implement:
        - [x] ~~`runtime.onInstalled` (`reason === "install"`) → **opens `/popup.html` (placeholder for `welcome.html`)**~~
        - [x] ~~`runtime.onInstalled` (`reason === "update"` & version changed) → **opens `/popup.html` (placeholder for `changelog.html`)**~~
        - [x] ~~`reinjectContentScripts()` for content script reinjection (with `contentScriptsInjected` session marker deduplication)~~
    - [x] ~~`listeners.ts` — Tab listener (`tabs.onRemoved` clears presence, `tabs.onActivated` starts reset timeout), storage listener (token expiry)~~
    - [x] ~~`messages.ts` — Message handler (uses active-session tab guard, no lease manager)~~
    - [x] ~~`state.ts` — Minimal shared state (gateway instance, settings, presence logic: `publishPresence`, `clearPresence`, `handleInfoUpdate`, `handleTimeUpdate`, `handleStopped`, `reinjectContentScripts`)~~
    - [x] ~~Clean barrel exports in `src/entrypoints/background/index.ts`~~
- [x] ~~**Verification Gate:** `bun run lint && bun run typecheck && bun run build:chrome && bun run build:firefox && bun run build:edge` ✅~~

---

## Micro-Phase 9 — Reactive Popup UI & Expanded Settings

- [x] ~~Replace 3-second polling in `useExtensionStatus.ts`:~~
    - [x] ~~Use `storage.defineItem(...).watch()` subscriptions for all settings~~
    - [x] ~~Instant reactive updates for toggles, connection badges, Now Playing card~~
- [x] ~~Expand `SettingsView.tsx`:~~
    - [x] ~~**Presence Customization** section:~~
        - [x] ~~Show Episode Title (toggle)~~
        - [x] ~~Show Progress Bar (toggle)~~
        - [x] ~~**REPLACED:** Show Site Name → `titleAsActivityName` (Anime Title as Activity, default `true`)~~
        - [x] ~~**DROPPED:** Show Activity Buttons (toggle)~~
    - [x] ~~**Site Controls** section:~~
        - [x] ~~Per-site enable/disable toggles (14 built-in sites from `strategies`)~~
    - [x] ~~**DROPPED:** Custom Mirror Domains section~~
    - [x] ~~**Leaderboard** section:~~
        - [x] ~~Opt-in toggle (default `false`, explained)~~
    - [x] ~~**Diagnostics** section:~~
        - [x] ~~Anonymous Usage & Crash Diagnostics opt-out toggle (default `true`)~~
    - [x] ~~**Advanced** section:~~
        - [x] ~~Clear Status After (`resetActivityTimeout`) dropdown~~
        - [x] ~~Update Status Every (`checkActivityInterval`) dropdown~~
- [x] ~~**Verification Gate:** `bun run lint && bun run typecheck && bun run build:chrome && bun run build:firefox && bun run build:edge` ✅~~

---

## Micro-Phase 10 — Onboarding (`welcome.html`) & Dynamic Changelog (`changelog.html`)

- [ ] Create `src/entrypoints/welcome/`:
    - [ ] `welcome.html` (unlisted HTML entrypoint)
    - [ ] `WelcomeApp.tsx` — 2-step wizard:
        - [ ] Step 1: Connect Discord (PKCE flow explanation + button)
        - [ ] Step 2: Privacy, Leaderboard & Diagnostics (clear opt-in/opt-out toggles + "Open Supported Site" CTA)
    - [ ] Shared semantic CSS tokens from global CSS
- [ ] Create `src/entrypoints/changelog/`:
    - [ ] `changelog.html` (unlisted HTML entrypoint)
    - [ ] `ChangelogApp.tsx` — Dynamic viewer:
        - [ ] Fetch `GET ${WXT_API_BASE_URL}/api/changelog`
        - [ ] Cache latest response in `storage.local` for offline
        - [ ] Clean fallback view if unreachable
    - [ ] Shared semantic CSS tokens from global CSS
- [ ] Update `wxt.config.ts` entrypoints for `welcome` and `changelog`
- [ ] **Update `src/entrypoints/background/lifecycle.ts`** to open `/welcome.html` on `install` and `/changelog.html` on `update` (replacing `/popup.html` placeholder)
- [ ] **Verification Gate:** `bun run lint && bun run typecheck && bun run build:chrome && bun run build:firefox && bun run build:edge`

---

## Micro-Phase 11 — Backend API Client, Leaderboard & Telemetry Clients

- [ ] Create `src/shared/api/client.ts`:
    - [ ] Typed HTTP client with `import.meta.env.WXT_API_BASE_URL`
    - [ ] Offline-resilient: core Discord RP works 100% if unset/unreachable
    - [ ] Auth headers (JWT from backend session)
- [ ] Create `src/domains/leaderboard/`:
    - [ ] `client.ts` — `POST /api/auth/session`, `POST /api/leaderboard/heartbeat`, `GET /api/leaderboard/weekly`
    - [ ] `heartbeat.ts` — `browser.alarms` 1-minute interval flush (only when: `leaderboardOptIn && isServerMember && activityEnabled && !privacyEnabled && hasActiveSession() && gateway.isConnected()`)
    - [ ] Clean barrel exports in `src/domains/leaderboard/index.ts`
- [ ] Create `src/domains/telemetry/`:
    - [ ] `client.ts` — `POST /api/telemetry/ingest` (batched events + deduplicated errors)
    - [ ] `events.ts` — Anonymous events: `install`, `update`, `session_ping`, `site_usage` (siteKey, utcHour, browser, extVersion — NO PII)
    - [ ] `errors.ts` — Deduplicated error aggregates (fingerprint, entrypoint, siteKey, action, message, stackSample, extVersion)
    - [ ] `batcher.ts` — Batch + flush logic
    - [ ] Clean barrel exports in `src/domains/telemetry/index.ts`
- [ ] **Verification Gate:** `bun run lint && bun run typecheck`

---

## Micro-Phase 12 — End-to-End Validation & Migration Guide

- [ ] Full verification suite:
    - [ ] `bun run lint` — Zero Biome errors
    - [ ] `bun run typecheck` — Zero TypeScript errors
    - [ ] `bun run build:chrome` — Success
    - [ ] `bun run build:firefox` — Success
    - [ ] `bun run build:edge` — Success
- [ ] Verify every checkbox in `v3_PLAN.md` is struck through
- [ ] Output complete `v2.9.3 → v3.0.0` extension + separate backend repo setup guide
- [ ] **Final Gate:** All builds pass, all tasks complete

````

### `AGENTS.md`

````markdown
# AniKehai v3.0.0 — Architectural Invariants & Coding Standards

> Source of truth for all agents and human contributors. Violations block merges.

---

## 1. Architecture Principles

### 1.1 Human-First Minimal Architecture

- **Flat over nested** — Max 3 directory levels. Avoid deep hierarchies.
- **Small modules** — Single responsibility. Target < 200 lines per file.
- **Explicit over implicit** — No magic, no hidden conventions. Prefer plain functions over classes.
- **Domain-driven folders** — `src/domains/{discord,playback,scraper,anilist,customization,leaderboard,telemetry}/` own their logic.
- **Entrypoints are thin** — `src/entrypoints/{background,content,popup,welcome,changelog}/` only wire domains.

### 1.2 Domain Boundaries (Strict)

| Domain          | Responsibility                                           | Must NOT                                      |
| --------------- | -------------------------------------------------------- | --------------------------------------------- |
| `discord`       | OAuth PKCE, Gateway v10 WS, external assets              | Know about scraper sites or playback logic    |
| `playback`      | Session lease, state evaluation, hysteresis              | Know about Discord payloads or site selectors |
| `scraper`       | Site strategies, SPA observers, metadata extraction      | Know about Discord or storage schemas         |
| `anilist`       | Public GraphQL cover/metadata + persistent cache         | Know about playback state or Discord          |
| `customization` | User toggles, site disables, custom domains, permissions | Know about scraper internals                  |
| `leaderboard`   | Opt-in watch-time heartbeat, server membership sync      | Know about site strategies                    |
| `telemetry`     | Anonymous event/error batching                           | Know about Discord user identity              |
| `storage`       | Typed `defineItem` schemas + `.watch()` reactors         | Contain business logic                        |

### 1.3 Cross-Domain Communication

- **Background ↔ Content** — Typed `RuntimeMessage` (defined in `shared/types.ts`)
- **Background ↔ Popup** — Same `RuntimeMessage` via `runtime-messages.ts`
- **Domain ↔ Domain** — Only via background orchestrator. No direct imports across `domains/`.
- **Storage** — Single source of truth. Domains read/write via `shared/storage/` items only.

---

## 2. TypeScript Rules (Strict)

### 2.1 Forbidden Patterns

```typescript
// ❌ NEVER — Non-null assertion
const x = foo!;
const y = bar!.baz;

// ❌ NEVER — `any` without justification comment
const data: any = fetch();

// ❌ NEVER — Implicit `any` in callbacks
arr.map((x) => x.prop); // Annotate: arr.map((x: Type) => x.prop)
```
````

### 2.2 Required Patterns

```typescript
// ✅ Explicit null checks
if (foo !== null) {
    foo.bar;
}
const x = foo ?? defaultValue;

// ✅ Discriminated unions for state
type PlaybackState = StoppedState | ActiveState;
if (state.type === "WATCHING") {
    state.title;
}

// ✅ Branded types for IDs
type DiscordId = string & { __brand: "DiscordId" };
type TabId = number & { __brand: "TabId" };
```

### 2.3 Strictness Config (from `tsconfig.json`)

- `strict: true` (enforced by WXT base config)
- `noUncheckedIndexedAccess: true`
- `exactOptionalPropertyTypes: true`
- `noImplicitOverride: true`

---

## 3. Biome Rules (Enforced)

### 3.1 Formatter

- **Quotes:** Double (`"`)
- **Indentation:** 4 spaces
- **Line Width:** 100
- **Trailing Commas:** ES5 (all multi-line)
- **Semicolons:** Always

### 3.2 Linter (Recommended + Overrides)

```json
{
    "linter": {
        "rules": {
            "preset": "recommended",
            "a11y": { "noSvgWithoutTitle": "off" },
            "correctness": { "noUnusedVariables": "error" },
            "style": {
                "noNonNullAssertion": "error",
                "useConst": "error",
                "noVar": "error"
            },
            "suspicious": { "noExplicitAny": "warn" }
        }
    },
    "assist": {
        "actions": {
            "source": { "organizeImports": "on" }
        }
    }
}
```

### 3.3 Import Organization (Auto)

1. External packages
2. Internal `@/` aliases
3. Relative imports
4. Types (grouped with `import type`)

---

## 4. React & UI Patterns

### 4.1 Component Rules

- **Function components only** — No classes.
- **Props as single object** — `interface Props { ... }` destructured in signature.
- **Motion via `motion/react`** — Use `AnimatePresence` for enter/exit.
- **Semantic tokens only** — Reference `var(--token-name)` or Tailwind `@theme` values. No raw hex/rgb in components.
- **No inline styles** — Exception: `style={{ width: `${percent}%` }}` for dynamic progress bars.

### 4.2 State Management

- **Local UI state** — `useState` / `useReducer` inside component.
- **Cross-component reactive state** — `shared/storage/` items with `.watch()` subscriptions.
- **No Context providers** — Avoid React Context. Use storage watchers instead.
- **No global stores** — No Zustand, Redux, Jotai.

### 4.3 Tailwind CSS v4 (`@theme`) — Stitch Design System

```css
@theme {
    /* Surfaces & Borders */
    --color-surface: #13141a;
    --color-surface-low: #191b23;
    --color-surface-container: #1e202a;
    --color-surface-high: #272a36;
    --color-outline-variant: #2c2f3e;
    --color-outline: #6e7489;

    /* Text & Accents */
    --color-on-surface: #f1f5f9;
    --color-on-surface-variant: #9ba1b4;
    --color-primary: #22d3ee;
    --color-on-primary: #042f38;
    --color-discord: #5865f2;
    --color-success: #34d399;
    --color-error: #f87171;

    /* Typography */
    --font-display: "Space Grotesk", ui-sans-serif, system-ui, sans-serif;
    --font-sans: "Geist", ui-sans-serif, system-ui, sans-serif;
    --font-mono: "Space Mono", ui-monospace, SFMono-Regular, monospace;
}
```
Usage: `bg-surface`, `text-on-surface`, `border-outline-variant`, `hover:border-primary/40`, `font-display`, `font-sans`, `font-mono`.

---

## 5. WXT & Extension Patterns

### 5.1 Entrypoint Definitions

```typescript
// Background — defineBackground(() => { ... })
// Content — defineContentScript({ matches, allFrames, main(ctx) { ... } })
// Popup — defineUnlistedScript({ entrypoint: "popup" }) + HTML (450×600, data-surface="popup")
// Welcome — defineUnlistedScript({ entrypoint: "welcome" }) + HTML (full viewport)
// Changelog — defineUnlistedScript({ entrypoint: "changelog" }) + HTML (full viewport)
```

### 5.2 Storage (`wxt/utils/storage`)

```typescript
import { storage } from "wxt/utils/storage";

export const activityEnabled = storage.defineItem<<boolean>>("local:activity_enabled", {
  fallback: true,
});

// Reactive watcher
const unwatch = activityEnabled.watch((newVal) => { ... });
```

### 5.3 Manifest Generation

- Permissions, host permissions, browser-specific settings in `wxt.config.ts` manifest function.
- Chrome `key` for consistent extension ID.
- Firefox `data_collection_permissions` for telemetry declaration.

### 5.4 Multi-Browser Builds

- `bun run build:chrome` / `build:firefox` / `build:edge`
- `import.meta.env.BROWSER` for runtime browser detection.
- Handle `browser.*` vs `chrome.*` via WXT polyfills (prefer `browser.*`).

---

## 6. Discord Gateway v10 Protocol

### 6.1 WebSocket Lifecycle

```
OP 10 (Hello) → Heartbeat Interval
OP 2 (Identify) → Token + Properties
OP 11 (Heartbeat ACK)
OP 0 (Dispatch) → READY (seq, session_id)
OP 3 (Presence Update) → Activity Payload
OP 7 (Reconnect) → Graceful reconnect
OP 9 (Invalid Session) → Clear token, full reconnect
Close 4004 → Token expired → Refresh + reconnect
```

### 6.2 Activity Payload Rules (v3.0.0)

- **Timestamps** — Only when `showProgressBar === true` AND playing (not paused).
- **Assets** — Large: external asset (`mp:...`) or `default_cover`. Small: `play`/`pause` app assets.
- **State** — `episode + ": " + episodeName` (when `showEpisodeTitle`) truncated to 128 chars.
- **Privacy Mode** — Title `"Anime"`, episode `"Private Session"`, no timestamps, no cover.

### 6.3 Token Management

- PKCE OAuth2 (`sdk.social_layer_presence`, `openid`)
- Access token + refresh token in `storage.local`
- Auto-refresh 5 min before expiry
- Mobile fallback: `MOBILE_REDIRECT_URI` = `https://anikehai.vercel.app/auth`

---

## 7. Scraper Architecture

### 7.1 Site Strategy Interface

```typescript
interface AnimeSite {
    domains: string[]; // Main frame hostnames
    iframe_src: string[]; // Cross-origin player iframe hosts
    getAnimeMetadata: () => AnimeMetadata;
    getProgressStats: () => ProgressStats;
    displayName?: string; // Optional UI display name (defaults to key)
}
```

### 7.2 Zero-Config Auto-Loaded Sites (v3.0.0)

**No manual `index.ts` array.** Adding a new site requires **only** creating a file in `src/domains/scraper/sites/<siteKey>.ts`.

- **Canonical `key`** — Derived from filename: `hianime.ts` → `"hianime"`, `miruro-v2.ts` → `"miruro-v2"`. Used by `disabledSites`, `customDomains`, popup toggles, telemetry `siteKey`.
- **`displayName`** — Optional metadata on `AnimeSite` for UI (defaults to key with first letter capitalized).
- **Auto-discovery** — `strategies` array and `strategyByKey` map are automatically generated from all `./sites/*.ts` files (excluding `index.ts` and `*.test.ts`).
- **Dual-compatible loader** — Works in both:
    - `wxt.config.ts` (Bun/Node config-evaluation time via `import.meta.glob` or synchronous `glob` + dynamic import)
    - Vite runtime bundle (`content.ts`, `popup`) via Vite virtual module / `import.meta.glob`

### 7.3 SPA Navigation Detection

- **Primary:** WXT `ctx.addEventListener("wxt:locationchange", handler)`
- **Secondary:** Debounced `MutationObserver` (300ms) on `document.body`
- **Grace Period:** 30s for Kaa.lt episode pages only

### 7.4 Frame Coordination

- **Main Frame** — Metadata authority (title, episode, cover)
- **Video Iframe** — Time authority (currentMs, durationMs, isPaused)
- **BroadcastChannel** — `anikehai-presence-coordination` for cross-frame signals

### 7.5 Universal Cover Fallback

1. Site strategy returns `coverUrl`
2. `sanitizeCoverUrl()` validates against allowlist
3. If rejected/missing → Background calls `fetchAniListCoverByTitle(title)`
4. Cache result in `storage.local` (key: `anilist_cover:{title}`)
5. Retry with AniList cover on next cycle

---

## 8. Session Lease Manager (Playback Domain)

### 8.1 Lease Candidate

```typescript
interface LeaseCandidate {
    tabId: TabId;
    siteKey: string;
    isPlaying: boolean;
    isAudible: boolean;
    isFocusedWindow: boolean;
    isPip: boolean;
    lastHeartbeatAt: number;
    metadata: AnimeMetadata;
    progress: ProgressStats;
}
```

### 8.2 Priority Rules (Deterministic)

1. **Playing + Audible** (or active PiP video) — Always wins
2. **Focused Window** — Among playing+audible tabs
3. **Most Recent** — `lastHeartbeatAt` descending

### 8.3 Anti-Flicker Hysteresis

- Current lease holder retains lock until:
    - Pauses, closes, navigates off episode, OR
    - Another tab sustains **strictly higher priority for ≥ 2.5s**
- Prevents oscillation between two active tabs

### 8.4 Persistence

- State in `storage.session` (survives MV3 worker restart)
- Hydrate on background startup
- Prune stale candidates (> 60s no heartbeat)

---

## 9. Backend API Contract (Separate Repo)

### 9.1 Extension → Backend Communication

- Base URL: `import.meta.env.WXT_API_BASE_URL` (optional)
- **Offline-Resilient:** Core Discord RP works 100% if unset/unreachable
- Auth: JWT from `POST /api/auth/session` (stored in `storage.local`)

### 9.2 Endpoints (Summary)

| Endpoint                          | Auth | Purpose                                         |
| --------------------------------- | ---- | ----------------------------------------------- |
| `POST /api/auth/session`          | None | Verify Discord user + server membership         |
| `POST /api/leaderboard/heartbeat` | JWT  | Increment watch-time (rate-limited server-side) |
| `GET /api/leaderboard/weekly`     | None | Public leaderboard for bot/landing page         |
| `POST /api/telemetry/ingest`      | None | Anonymous events + error aggregates             |
| `GET /api/changelog`              | None | Published release notes (cached)                |

### 9.3 CORS

- Allow: `chrome-extension://*`, `moz-extension://*`, `https://anikehai.vercel.app`
- Credentials: Not required

---

## 10. Privacy & Compliance

### 10.1 Data Minimization

- **Never sent to Sentry:** Discord user ID, username, tokens, URLs, titles
- **Never sent to Backend:** Discord IDs (except via JWT auth), raw IPs, episode titles, URLs
- **Telemetry Events:** `siteKey`, `utcHour`, `browser`, `extVersion` only
- **Error Aggregates:** Fingerprint, entrypoint, siteKey, action, message, stackSample, extVersion

### 10.2 User Controls

- `telemetryEnabled` (default `true`, opt-out in Settings + onboarding)
- `leaderboardOptIn` (default `false`, explicit opt-in)
- `privacyEnabled` (Go Incognito — suppresses leaderboard + masks presence)
- Firefox `data_collection_permissions`: `telemetry` declared

### 10.3 IP Handling

- Backend derives `country_code` from `x-vercel-ip-country` header
- **Never store raw IP addresses**

---

## 11. Testing & Verification

### 11.1 Mandatory Gates (Every Micro-Phase)

```bash
bun run lint       # Biome: zero errors
bun run typecheck  # tsc --noEmit: zero errors
```

### 11.2 Build Gates (Entrypoint/Manifest Changes)

```bash
bun run build:chrome && bun run build:firefox && bun run build:edge
```

### 11.3 No-Test Policy for v3.0.0

- Unit tests deferred to v3.1+
- Manual verification via extension load in browser
- CI runs lint + typecheck + multi-browser build

---

## 12. Git & Release

### 12.1 Commit Messages

- Conventional Commits: `feat:`, `fix:`, `chore:`, `refactor:`, `docs:`
- **No `Co-Authored-By` trailers** — per §12.4 and CLAUDE.md Rule 8

### 12.2 Branch Strategy

- `main` — Stable releases
- `v3-alpha` — Current development (this branch)
- Feature branches for large micro-phases if needed

### 12.3 Versioning

- `package.json` version = extension version
- `v2.9.3` → `v3.0.0` on merge to main

### 12.4 Strict Git Commit Policy (Invariant)

- **NEVER** execute `git commit`, `git push`, or add `Co-Authored-By` trailers. All Git commits are reserved strictly for manual human review.
- **End-of-Phase Output Rule:** Immediately after a micro-phase passes `bun run lint && bun run typecheck` (and build checks where applicable) and its items are struck through in `v3_PLAN.md`, output **only 1 short, precise Conventional Commit message** (matching `commitlint.config.ts` allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`) so the entire completed micro-phase can be committed as a single atomic commit.

---

## 13. Tooling Aliases

| Command             | Use Instead Of      |
| ------------------- | ------------------- |
| `bun install`       | `npm install`       |
| `bun add <pkg>`     | `npm install <pkg>` |
| `bun run <script>`  | `npm run <script>`  |
| `bunx biome check`  | `npx biome check`   |
| `bunx tsc --noEmit` | `npx tsc --noEmit`  |

---

## 14. Quick Reference: File Templates

### 14.1 Domain Module (`domains/xyz/index.ts`)

```typescript
export { xyzFunction } from "./xyz-function";
export { XyzClass } from "./xyz-class";
export type { XyzType } from "./xyz-types";
```

### 14.2 Storage Item (`shared/storage/xyz.ts`)

```typescript
import { storage } from "wxt/utils/storage";

export const xyzSetting = storage.defineItem<Type>("local:xyz_setting", {
    fallback: defaultValue,
});
```

### 14.3 React Component

```typescript
import { motion } from "motion/react";

interface Props {
  // ...
}

export function Component({ prop }: Props) {
  return <motion.div>...</motion.div>;
}
```

---

_End of AGENTS.md — This document is the contract. Update it when architecture evolves._

````

### `CLAUDE.md`
```markdown
# AniKehai v3.0.0 — Claude Code Session Memory

> Auto-loaded by Claude Code at the start of every session. Import order: `@v3_PLAN.md` → `@AGENTS.md`

---

## Quick Start

```bash
# Run verification gate (lint + typecheck)
bun run validate

# Build all browsers
bun run build:chrome && bun run build:firefox && bun run build:edge
````

---

## Active Plan

@./v3_PLAN.md

---

## Architectural Invariants & Rules

@./AGENTS.md

---

## Design System Reference

@./DESIGN.md

---

## Backend API Contract

@./BACKEND_API_SPEC.md

---

## Session Rules (Non-Negotiable)

1. **Atomic Micro-Phases** — Pick ONE uncompleted micro-phase from `v3_PLAN.md` at a time. Never leave broken imports.
2. **Verification Gate** — After every micro-phase: `bun run lint && bun run typecheck` (and builds if touching entrypoints/manifest).
3. **Strikethrough Progress** — Mark completed tasks with `- [x] ~~Task description~~` in `v3_PLAN.md`. Never delete.
4. **`bun` Only** — Zero `npm`/`npx`/`yarn`/`pnpm`. Use `bun`, `bunx`, `bun install`, `bun add`, `bun run`.
5. **No Non-Null Assertions** — `!` is forbidden in TypeScript.
6. **Biome Compliance** — Double quotes, 4-space indent, organized imports.
7. **Single Repo** — This is the extension ONLY. Backend lives in separate repo per `BACKEND_API_SPEC.md`.
8. **Strict Git Commit Policy** — **NEVER** execute `git commit`, `git push`, or add `Co-Authored-By` trailers. All Git commits are reserved strictly for manual human review.
9. **End-of-Phase Output Rule** — Immediately after a micro-phase passes `bun run lint && bun run typecheck` (and build checks where applicable) and its items are struck through in `v3_PLAN.md`, output **only 1 short, precise Conventional Commit message** (matching `commitlint.config.ts` allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`) so the entire completed micro-phase can be committed as a single atomic commit.

---

## Key Paths

| Domain           | Path                          |
| ---------------- | ----------------------------- |
| Extension Config | `wxt.config.ts`               |
| Background       | `src/entrypoints/background/` |
| Content Script   | `src/entrypoints/content.ts`  |
| Popup UI         | `src/entrypoints/popup/`      |
| Welcome UI       | `src/entrypoints/welcome/`    |
| Changelog UI     | `src/entrypoints/changelog/`  |
| Shared UI        | `src/shared/ui/`              |
| Shared Storage   | `src/shared/storage/`         |
| Discord Domain   | `src/domains/discord/`        |
| Playback/Lease   | `src/domains/playback/`       |
| Scraper          | `src/domains/scraper/`        |
| AniList          | `src/domains/anilist/`        |
| Customization    | `src/domains/customization/`  |
| Leaderboard      | `src/domains/leaderboard/`    |
| Telemetry        | `src/domains/telemetry/`      |

---

## Current Version

`v3.0.0-alpha.2`

````

### `DESIGN.md`
```markdown
# AniKehai v3.0.0 — Design System Specification

> Semantic token contract, typography, motion & UI patterns. Single source of truth for `popup`, `welcome`, `changelog`.

---

## 1. Color Tokens (Semantic) — Stitch Design System

### 1.1 Core Palette

| Token                        | Value     | Usage                                 |
| ---------------------------- | --------- | ------------------------------------- |
| `--color-surface`            | `#13141A` | Page background (canvas)              |
| `--color-surface-low`        | `#191B23` | Surface container low                 |
| `--color-surface-container`  | `#1E202A` | Cards / panels                        |
| `--color-surface-high`       | `#272A36` | Elevated interactive elements / hover |
| `--color-outline-variant`    | `#2C2F3E` | Subtle borders                        |
| `--color-outline`            | `#6E7489` | Muted borders / icons                 |
| `--color-on-surface`         | `#F1F5F9` | Primary text                          |
| `--color-on-surface-variant` | `#9BA1B4` | Secondary/muted text                  |
| `--color-primary`            | `#22D3EE` | Primary actions, focus, links (cyan)  |
| `--color-on-primary`         | `#042F38` | Text on cyan buttons                  |
| `--color-discord`            | `#5865F2` | Discord blurple                       |
| `--color-success`            | `#34D399` | Success, connected                    |
| `--color-error`              | `#F87171` | Error, destructive                    |

### 1.2 Semantic Aliases (Tailwind `@theme`)

```css
@theme {
    /* Surfaces */
    --color-surface: var(--color-surface);
    --color-surface-low: var(--color-surface-low);
    --color-surface-container: var(--color-surface-container);
    --color-surface-high: var(--color-surface-high);

    /* Borders */
    --color-outline-variant: var(--color-outline-variant);
    --color-outline: var(--color-outline);

    /* Text */
    --color-on-surface: var(--color-on-surface);
    --color-on-surface-variant: var(--color-on-surface-variant);

    /* Accents */
    --color-primary: var(--color-primary);
    --color-on-primary: var(--color-on-primary);
    --color-discord: var(--color-discord);
    --color-success: var(--color-success);
    --color-error: var(--color-error);

    /* Typography */
    --font-display: var(--font-display);
    --font-sans: var(--font-sans);
    --font-mono: var(--font-mono);

    /* Border Radius */
    --radius-sm: var(--radius-sm);
    --radius-md: var(--radius-md);
    --radius-lg: var(--radius-lg);
    --radius-xl: var(--radius-xl);
    --radius-full: var(--radius-full);

    /* Duration */
    --duration-fast: var(--duration-fast);
    --duration-normal: var(--duration-normal);
    --duration-slow: var(--duration-slow);
}
````

Usage: `bg-surface`, `text-on-surface`, `border-outline-variant`, `hover:border-primary/40`, `font-display`, `font-sans`, `font-mono`.

---

## 2. Typography

### 2.1 Font Stack

```css
--font-display: "Space Grotesk", ui-sans-serif, system-ui, sans-serif;
--font-sans: "Geist", ui-sans-serif, system-ui, sans-serif;
--font-mono: "Space Mono", ui-monospace, SFMono-Regular, monospace;
```

### 2.2 Type Scale

| Role      | Size   | Weight | Line Height | Usage                           |
| --------- | ------ | ------ | ----------- | ------------------------------- |
| `display` | 20px   | 600    | 1.2         | Page titles (welcome/changelog) |
| `heading` | 16px   | 600    | 1.3         | Section headers                 |
| `body-lg` | 13px   | 400    | 1.5         | Primary body text               |
| `body`    | 12.5px | 400    | 1.5         | Standard body                   |
| `body-sm` | 11px   | 400    | 1.4         | Descriptions, hints             |
| `caption` | 10.5px | 400    | 1.3         | Meta, version, timestamps       |
| `mono`    | 12px   | 500    | 1.2         | Intervals, time, codes          |
| `button`  | 11px   | 500    | 1           | Button labels                   |

### 2.3 Text Color Mapping

- Primary: `text-on-surface` / `text-[var(--color-on-surface)]`
- Secondary: `text-on-surface-variant` / `text-[var(--color-on-surface-variant)]`
- Accent: `text-primary` / `text-[var(--color-primary)]`
- On Primary: `text-on-primary` / `text-[var(--color-on-primary)]`
- Discord: `text-discord` / `text-[var(--color-discord)]`
- Success: `text-success` / `text-[var(--color-success)]`
- Error: `text-error` / `text-[var(--color-error)]`

---

## 3. Spacing & Layout

### 3.1 Space Scale (4px base)

| Token       | Value | Usage          |
| ----------- | ----- | -------------- |
| `--space-1` | 4px   | Micro gaps     |
| `--space-2` | 8px   | Small gaps     |
| `--space-3` | 12px  | Medium gaps    |
| `--space-4` | 16px  | Standard gaps  |
| `--space-5` | 20px  | Large gaps     |
| `--space-6` | 24px  | Section gaps   |
| `--space-8` | 32px  | Major sections |

### 3.2 Container

- **Popup width:** 450px (locked via `data-surface="popup"`)
- **Popup height:** 600px (locked via `data-surface="popup"`)
- **Max content width (welcome/changelog):** 800px (`max-w-5xl`)
- **Horizontal padding:** 20px (`px-5`)

### 3.3 Border Radius

| Token           | Value  | Usage                          |
| --------------- | ------ | ------------------------------ |
| `--radius-sm`   | 8px    | Chips, badges, selects         |
| `--radius-md`   | 12px   | Buttons, inputs                |
| `--radius-lg`   | 16px   | Cards, panels                  |
| `--radius-xl`   | 20px   | Modals, major containers       |
| `--radius-full` | 9999px | Pills, avatars, progress rings |

---

## 4. Motion & Animation

### 4.1 Motion Principles

- **Respect `prefers-reduced-motion`** — All animations disable automatically
- **Duration tokens** — Fast (150ms), Normal (220ms), Slow (300ms)
- **Easing:** `ease-out` (cubic-bezier(0.25, 0.46, 0.45, 0.94)) for enter, `ease-in` for exit
- **Stagger:** 20ms per item for lists

### 4.2 Duration Tokens

```css
--duration-fast: 150ms;
--duration-normal: 220ms;
--duration-slow: 300ms;
```

### 4.3 Standard Transitions (motion/react)

```typescript
// Fade + Slide (enter/exit)
const slideFade = {
    initial: { opacity: 0, x: -16 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -16 },
    transition: { duration: 0.22, ease: "easeOut" },
};

// Scale tap feedback
const tapScale = { whileTap: { scale: 0.95 } };

// Spinner
const spin = {
    animate: { rotate: 360 },
    transition: { duration: 0.8, repeat: Infinity, ease: "linear" },
};
```

### 4.4 AnimatePresence Patterns

```tsx
// Page transitions (home ↔ settings)
<AnimatePresence mode="wait" initial={false}>
  {view === "home" ? (
    <motion.div key="home" {...slideFade} />  // x: -16
  ) : (
    <motion.div key="settings" {...slideFadeRight} />  // x: +16
  )}
</AnimatePresence>

// List items (now playing card)
<AnimatePresence mode="wait">
  <motion.div key={uniqueKey} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} />
</AnimatePresence>
```

---

## 5. Component Patterns

### 5.1 Panel (Base Card)

```tsx
<Panel variant="default" padding="md">
    {/* Content */}
</Panel>;
```

Variants:

- **Default:** `border-outline-variant bg-surface-container`
- **Low:** `border-outline-variant bg-surface-low`
- **High:** `border-outline-variant bg-surface-high`

Padding: `none` | `sm` (p-3) | `md` (p-4) | `lg` (p-6)

### 5.2 ToggleSwitch

```tsx
<ToggleSwitch
    checked={checked}
    onChange={onChange}
    label="Label"
    description="Description"
/>;
```

### 5.3 StatusBadge (Connection State)

```tsx
<StatusBadge state="live" />      // Connected (green)
<StatusBadge state="connecting" /> // Connecting (cyan)
<StatusBadge state="offline" />   // Disconnected (muted)
```

### 5.4 Select (Styled Native)

```tsx
<select className="w-10 h-6 rounded-lg border border-outline-variant bg-surface-low/50 px-2 text-[12px] font-mono text-on-surface focus:outline-none focus:ring-1 focus:ring-primary/50 appearance-none cursor-pointer py-1 leading-normal">
```

- Width fixed for known options (intervals: `w-10`)

### 5.5 Link Button (External)

```tsx
<a
    href={url}
    target="_blank"
    rel="noreferrer"
    className="flex items-center justify-between rounded-2xl border border-outline-variant bg-surface-container px-3.5 py-2.5 text-[12.5px] font-medium text-on-surface transition-colors hover:border-primary/40"
>
    <span className="flex items-center gap-2">
        <Link size={15} className="text-discord" />
        Label
    </span>
    <ExternalLink size={13} className="text-on-surface-variant" />
</a>;
```

### 5.6 Destructive Button

```tsx
<motion.button whileTap={{ scale: 0.95 }} className="flex items-center gap-1.5 rounded-xl border border-error/30 bg-error/10 px-3 py-1.5 text-[11px] font-medium text-error transition-colors hover:bg-error/20 shrink-0">
```

### 5.7 InkDivider (Decorative)

```tsx
<InkDivider />;
```
Renders an SVG divider with `text-outline-variant` color.

### 5.8 Avatar

```tsx
<Avatar user={user} size="md" />;
```
Sizes: `sm` (h-8 w-8) | `md` (h-10 w-10) | `lg` (h-12 w-12)

### 5.9 BrandLogo

```tsx
<BrandLogo size="md" showVersion />;
```
Sizes: `sm` (h-8 w-8) | `md` (h-10 w-10) | `lg` (h-12 w-12)

### 5.10 PageShell (Welcome/Changelog Layout)

```tsx
<PageShell headerRight={<CustomHeaderRight />} footer={<CustomFooter />}>
    {/* Main content */}
</PageShell>;
```

---

## 6. Popup-Specific Layout

### 6.1 Shell Structure

```tsx
<div className="flex h-full flex-col bg-surface">
    <Header ... />
    <InkDivider className="px-5" />
    <div className="flex-1 min-h-0 px-5 overflow-y-auto overflow-x-hidden">
        <AnimatePresence>...</AnimatePresence>
    </div>
    <div className="shrink-0 px-5 py-4 text-center text-[10.5px] text-on-surface-variant/70">
        AniKehai · v{version}
    </div>
</div>
```

### 6.2 Home View (Now Playing / Idle)

```tsx
<div className="flex flex-col pt-2">
    {currentAnime ? <NowPlayingCard /> : <IdlePanel />}
    <div className="mt-4 flex flex-col gap-3">
        <ToggleSwitch label="Go Incognito" ... />
        <ToggleSwitch label="Hide Activity" ... />
    </div>
</div>
```

### 6.3 NowPlayingCard

- **Cover:** 112x160px (`h-28 w-20`), rounded-xl, object-cover
- **Fallback:** "No cover art yet" centered in surface-low
- **Title:** 13px bold, line-clamp-2, text-on-surface
- **Episode:** 11px muted, line-clamp-2, text-on-surface-variant
- **Status Pill:** 9px icon + 9px mono text, rounded-full, bg-black/55, backdrop-blur-sm

### 6.4 IdlePanel

- Ghost icon 26px, text-on-surface-variant
- "Nothing's playing" 13px medium text-on-surface/80
- Description 11px text-on-surface-variant, max-w-55, centered

---

## 7. Welcome & Changelog Pages (Shared)

### 7.1 Global CSS Import

All three entrypoints import `@/shared/ui/global.css` which contains all semantic tokens + base styles.

### 7.2 Page Container (PageShell)

```tsx
<PageShell>
    <main className="flex-1 max-w-5xl mx-auto w-full px-5 py-8">
        {/* Content */}
    </main>
</PageShell>;
```

### 7.3 Welcome Page

- **Hero:** BrandLogo (lg) + display heading + description
- **Connection Status:** Panel with StatusBadge + Discord connect button
- **Privacy Toggles:** Panel with ToggleSwitch for Go Incognito / Hide Activity
- **CTA:** Link button to Discord server

### 7.4 Changelog Page

- **Header:** BrandLogo (lg) with version badge
- **Placeholder:** Panel with "Changelog Coming Soon" message
- **Version List:** Placeholder for dynamic changelog entries from API

---

## 8. Dark Mode Only

- **No light mode support** — Extension is dark-only
- `color-scheme: dark` on `:root`
- All tokens optimized for dark backgrounds
- `prefers-color-scheme: light` → no changes (stay dark)

---

## 9. Accessibility

- **Focus visible:** `focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-surface`
- **Semantic HTML:** `<button>`, `<select>`, `<a>`, `<h1-3>`, `<main>`, `<section>`
- **ARIA:** `aria-label` on icon-only buttons, `role="img"` on avatar fallback
- **Reduced motion:** `@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }`

---

## 10. Token Reference (Quick Copy)

```css
:root {
    /* Surfaces & Borders */
    --color-surface: #13141a;
    --color-surface-low: #191b23;
    --color-surface-container: #1e202a;
    --color-surface-high: #272a36;
    --color-outline-variant: #2c2f3e;
    --color-outline: #6e7489;

    /* Text & Accents */
    --color-on-surface: #f1f5f9;
    --color-on-surface-variant: #9ba1b4;
    --color-primary: #22d3ee;
    --color-on-primary: #042f38;
    --color-discord: #5865f2;
    --color-success: #34d399;
    --color-error: #f87171;

    /* Typography */
    --font-display: "Space Grotesk", ui-sans-serif, system-ui, sans-serif;
    --font-sans: "Geist", ui-sans-serif, system-ui, sans-serif;
    --font-mono: "Space Mono", ui-monospace, SFMono-Regular, monospace;

    /* Border Radius */
    --radius-sm: 8px;
    --radius-md: 12px;
    --radius-lg: 16px;
    --radius-xl: 20px;
    --radius-full: 9999px;

    /* Duration */
    --duration-fast: 150ms;
    --duration-normal: 220ms;
    --duration-slow: 300ms;
}
```

---

_End of DESIGN.md — Update when design evolves. All UI must reference these tokens._

````

### `package.json`
```json
{
    "name": "anikehai",
    "private": true,
    "version": "3.0.0-alpha.4",
    "type": "module",
    "packageManager": "bun@1.4.3",
    "engines": {
        "node": ">=26",
        "bun": ">=1.4.3"
    },
    "scripts": {
        "dev:chrome": "wxt",
        "dev:firefox": "wxt -b firefox",
        "dev:edge": "wxt -b edge",
        "build:chrome": "wxt build",
        "build:firefox": "wxt build -b firefox",
        "build:edge": "wxt build -b edge",
        "zip:chrome": "wxt zip",
        "zip:firefox": "wxt zip -b firefox",
        "zip:edge": "wxt zip -b edge",
        "typecheck": "tsc --noEmit",
        "lint": "bunx biome check",
        "lint:fix": "bunx biome check --write",
        "format": "bunx biome format --write",
        "validate": "bun run lint && bun run typecheck",
        "postinstall": "wxt prepare && lefthook install"
    },
    "dependencies": {
        "lucide-react": "^1.84.0",
        "motion": "^14.14.0",
        "react": "^19.3.1",
        "react-dom": "^19.3.1"
    },
    "devDependencies": {
        "@biomejs/biome": "2.6.9",
        "@commitlint/cli": "^21.3.0",
        "@commitlint/config-conventional": "^21.3.0",
        "@tailwindcss/vite": "^4.3.5",
        "@types/bun": "^1.4.5",
        "@types/react": "^19.3.3",
        "@types/react-dom": "^19.3.0",
        "@wxt-dev/module-react": "^1.2.2",
        "lefthook": "^2.2.4",
        "tailwindcss": "^4.3.5",
        "typescript": "^7.0.2",
        "vite": "^8.4.0",
        "web-ext": "^10.8.0",
        "wxt": "^0.21.5"
    },
    "trustedDependencies": [
        "lefthook"
    ]
}

````

### `wxt.config.ts`

```typescript
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "wxt";
import { getContentScriptMatches } from "./src/domains/scraper/config";

export default defineConfig((async (): Promise<import("wxt").UserConfig> => {
    const matches = await getContentScriptMatches();

    return {
        srcDir: "src",
        manifest: ({ browser }: { browser: string }) => ({
            name: "AniKehai",
            ...(browser !== "firefox"
                ? {
                      key: "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAu+VrTvAa1lImCgCA/7mHz/Uvrp5WojKj907yEZbFVzHI8opZitOZe2UsO0kJJg2vpz6SiGJqcswWheooujJiVWI8h2QVCwHnXXHRnrKfxTv9sLmTH8w3wyRwgibUPE+Yyc2GChRUjWJqH30FxrSxH47tbvnghJEZaqcmyAerPMwOSzOyGs6Qj5AZzHtMsCH6UHCf0wM+e1kLuqvXgm93Qsg7jOGlaK3zq84vqt2E1dzxwnv1DFyGVnA3YZYD3b8ShuGIeKHF+f3VmNGYoBaXEg5XWcFfIMcw64Igu2m0LMGBm7ix6bRLfZsQk1mPaZYA+XVb+Td3+4KOana94P1vtQIDAQAB",
                  }
                : {}),
            permissions: [
                "storage",
                "tabs",
                "scripting",
                "alarms",
                ...(browser !== "firefox" ? ["identity"] : []),
            ],
            host_permissions: [
                ...matches,
                "https://discord.com/*",
                "wss://gateway.discord.gg/*",
                "https://graphql.anilist.co/*",
                "https://api.anikehai.workers.dev/*",
            ],
            browser_specific_settings: {
                gecko: {
                    id: "anime-rpc@minkxx.dev",
                    strict_min_version: "142.0",
                    data_collection_permissions: {
                        required: ["none"],
                        optional: ["technicalAndInteraction"],
                    },
                },
            },
        }),
        vite: () => ({
            plugins: [tailwindcss()],
            build: {
                sourcemap: false,
            },
        }),
        modules: ["@wxt-dev/module-react"],
        zip: {
            includeSources: [
                "public/**",
                "src/**",
                "package.json",
                "bun.lock*",
                "wxt.config.ts",
                "tsconfig.json",
                "README.md",
                "LICENSE",
            ],
            excludeSources: [
                "**/*.test.ts",
                "**/*.test.tsx",
                "**/*.spec.ts",
                "**/*.spec.tsx",
                "**/__tests__/**",
            ],
        },
    };
}) as unknown as import("wxt").UserConfig);
```
