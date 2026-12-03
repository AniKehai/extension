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
```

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
