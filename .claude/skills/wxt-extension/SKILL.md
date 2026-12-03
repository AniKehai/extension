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
```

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
