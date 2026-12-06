# AniKehai v3.0.0 — Claude Code Session Memory

> Auto-loaded by Claude Code at the start of every session. Import order: `@v3_PLAN.md` → `@AGENTS.md`

---

## Quick Start

```bash
# Run verification gate (lint + typecheck)
bun run validate

# Build all browsers
bun run build:chrome && bun run build:firefox && bun run build:edge
```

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
