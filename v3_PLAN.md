# AniKehai v3.0.0 — Micro-Phase Roadmap

> **Rule:** Execute ONE micro-phase at a time. Run `bun run validate` after each. Mark complete with `- [x] ~~Task~~`. Never delete.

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
    - [x] ~~Add `optional_host_permissions: ["*://*/*"]` for custom mirror domains~~
    - [x] ~~Add Firefox `browser_specific_settings.gecko.data_collection_permissions` with `telemetry` declared~~
    - [x] ~~Keep Chrome `key`, `identity` permission~~
    - [x] ~~Verify `host_permissions` includes Discord, AniList, Sentry, and extracted site matches~~
- [x] ~~Verify multi-browser build configs (`chrome`, `firefox`, `edge`) in `package.json` scripts~~
- [x] ~~**Verification Gate:** `bun run lint && bun run typecheck && bun run build:chrome && bun run build:firefox && bun run build:edge` ✅~~

---

## Micro-Phase 3 — Typed Storage & Theme Tokens

- [x] ~~Create `src/shared/storage/` with `wxt/utils/storage` items:~~
    - [x] ~~`local` items: `activityEnabled`, `privacyEnabled`, `resetActivityTimeout`, `checkActivityInterval`, `discordToken`, `discordUser`, `disabledSites`, `customDomains`, `leaderboardOptIn`, `telemetryEnabled`, `lastSeenVersion`, `oauthVerifier`, `authError`, `enableLogs`~~
    - [x] ~~`session` items: `sessionLease` (Single-Active-Session Lease Manager state)~~
    - [x] ~~Legacy key compatibility for v2.9.3 migration~~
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
    - [x] ~~`gateway.ts` → `src/domains/discord/gateway.ts` (WebSocket v10, presence queue, activity buttons support)~~
    - [x] ~~`assets.ts` → `src/domains/discord/assets.ts` (external assets + app asset fallback)~~
    - [x] ~~Add `activity-buttons.ts` for button payload construction~~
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
    - [x] ~~`settings.ts` — Typed storage items for:
        - [x] ~~`showEpisodeTitle` (boolean, default `true`)~~
        - [x] ~~`showProgressBar` (boolean, default `true`)~~
        - [x] ~~`showSiteName` (boolean, default `true`)~~
        - [x] ~~`showActivityButtons` (boolean, default `true`)~~
        - [x] ~~`disabledSites` (string[], default `[]`)~~
        - [x] ~~`customDomains` (Record<string, string>, default `{}`)~~
    - [x] ~~`domain-registry.ts` — `browser.scripting.registerContentScripts` for dynamic custom mirror domains~~
    - [x] ~~`permissions.ts` — `browser.permissions.request({ origins })` helper~~
    - [x] ~~Clean barrel exports in `src/domains/customization/index.ts`~~
- [x] ~~**Verification Gate:** `bun run lint && bun run typecheck` ✅~~

---

## Micro-Phase 6 — Multi-Tab & PiP Session Lease Engine

- [x] ~~Create `src/domains/playback/`:
    - [x] ~~`lease-manager.ts` — `storage.session`-backed Single-Active-Session Lease Manager:
        - [x] ~~Track candidates: `tabId`, `siteKey`, `isPlaying`, `isAudible`, `isFocusedWindow`, `isPip`, `lastHeartbeatAt`, `metadata`, `progress`~~
        - [x] ~~Priority Rules: 1) Playing+Audible (or PiP) > 2) Focused window > 3) Most recent~~
        - [x] ~~Anti-flicker hysteresis: 2.5s sustained higher priority before lease transfer~~
        - [x] ~~Persist to `storage.session` for MV3 worker restart survival~~
    - [x] ~~`state.ts` — Refactored `currentAnimeState`, `evaluateDiscordUpdate`, `commitBroadcast`~~
    - [x] ~~`hooks.ts` — `useSessionLease()` for background coordination~~
    - [x] ~~Clean barrel exports in `src/domains/playback/index.ts`~~
- [x] ~~Remove `!sender.tab?.active` guard in `messages.ts` (PiP/secondary monitor support)~~
- [x] ~~**Verification Gate:** `bun run lint && bun run typecheck` ✅~~

---

## Micro-Phase 7 — SPA-Aware Scraper & Universal Cover Fallback

- [x] ~~Move `src/scraper/` → `src/domains/scraper/`:
    - [x] ~~`extractor.ts` → `src/domains/scraper/extractor.ts`~~
    - [x] ~~`parser.ts` → `src/domains/scraper/parser.ts`~~
    - [x] ~~`sites/` → `src/domains/scraper/sites/` (all 14 strategies)~~
    - [x] ~~**Implement zero-config auto-loader in `src/domains/scraper/index.ts`:**~~
        - [x] ~~Auto-discover all `./sites/*.ts` files (excluding `index.ts`, `*.test.ts`)~~
        - [x] ~~Derive canonical `key` from filename (e.g., `hianime.ts` → `"hianime"`)~~
        - [x] ~~Support optional `displayName` on `AnimeSite` for UI~~
        - [x] ~~Export `strategies: AnimeSite[]` (deterministic order) and `strategyByKey: Record<string, AnimeSite>`~~
        - [x] ~~Works in both `wxt.config.ts` (Bun/Node config time) and Vite runtime bundle~~
- [x] ~~Upgrade `content.ts`:~~
    - [x] ~~Listen to WXT `wxt:locationchange` for SPA navigation~~
    - [x] ~~Add debounced `MutationObserver` (300ms) on main frame~~
    - [x] ~~Fix `check_activity_interval`: read from storage reactively, not hardcoded constant~~
    - [x] ~~Respect `disabledSites` — short-circuit immediately~~
    - [x] ~~Complete/streamline `BroadcastChannel` coordination (main frame = metadata authority, iframe = time authority)~~
- [x] ~~Wire universal AniList cover fallback:~~
    - [x] ~~When site strategy returns no `coverUrl` or sanitization rejects, call `fetchAniListCoverByTitle` in background~~
    - [x] ~~Update `sanitizeCoverUrl` allowlists cleanly~~
- [x] ~~**Verification Gate:** `bun run lint && bun run typecheck` ✅~~

---

## Micro-Phase 8 — Background Orchestrator & Lifecycle

- [x] ~~Refactor `src/entrypoints/background/`:
    - [x] ~~`index.ts` — Thin orchestrator wiring:
        - [x] ~~`storage.session` lease state hydration on startup~~
        - [x] ~~`browser.alarms` for lease cleanup / leaderboard heartbeat~~
        - [x] ~~Dynamic custom-domain registration via `customization/domain-registry`~~
        - [x] ~~Discord Gateway connection management~~
    - [x] ~~`lifecycle.ts` — Implement:
        - [x] ~~`runtime.onInstalled` (`reason === "install"`) → open `welcome.html`~~
        - [x] ~~`runtime.onInstalled` (`reason === "update"` & version changed) → open `changelog.html`~~
        - [x] ~~`reinjectContentScripts()` for custom domain updates~~
    - [x] ~~`listeners.ts` — Tab listener (mobile redirect), storage listener (token expiry)~~
    - [x] ~~`messages.ts` — Message handler (remove `!sender.tab?.active`, use lease manager)~~
    - [x] ~~`state.ts` — Minimal shared state (gateway instance, settings)~~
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
        - [x] ~~Show Site Name (toggle)~~
        - [x] ~~Show Activity Buttons (toggle)~~
    - [x] ~~**Site Controls** section:~~
        - [x] ~~Per-site enable/disable toggles (14 built-in sites)~~
    - [x] ~~**Custom Mirror Domains** section:~~
        - [x] ~~Add/remove custom domain → site strategy mappings~~
        - [x] ~~Permission request + dynamic registration feedback~~
    - [x] ~~**Leaderboard** section:~~
        - [x] ~~Opt-in toggle (default `false`, explained)~~
    - [x] ~~**Diagnostics** section:~~
        - [x] ~~Anonymous Usage & Crash Diagnostics opt-out toggle (default `true`)~~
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
- [ ] **Verification Gate:** `bun run lint && bun run typecheck && bun run build:chrome && bun run build:firefox && bun run build:edge`

---

## Micro-Phase 11 — Backend API Client, Leaderboard & Telemetry Clients

- [ ] Create `src/shared/api/client.ts`:
    - [ ] Typed HTTP client with `import.meta.env.WXT_API_BASE_URL`
    - [ ] Offline-resilient: core Discord RP works 100% if unset/unreachable
    - [ ] Auth headers (JWT from backend session)
- [ ] Create `src/domains/leaderboard/`:
    - [ ] `client.ts` — `POST /api/auth/session`, `POST /api/leaderboard/heartbeat`, `GET /api/leaderboard/weekly`
    - [ ] `heartbeat.ts` — `browser.alarms` 1-minute interval flush (only when: `leaderboardOptIn && isServerMember && activityEnabled && !privacyEnabled && leaseHeld`)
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
