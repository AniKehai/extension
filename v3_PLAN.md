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
