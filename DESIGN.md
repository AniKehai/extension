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
```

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
