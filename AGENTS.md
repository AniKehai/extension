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
