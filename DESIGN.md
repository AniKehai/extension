# AniKehai v3.0.0 — Design System Specification

> Semantic token contract, typography, motion & UI patterns. Single source of truth for `popup`, `welcome`, `changelog`.

---

## 1. Color Tokens (Semantic)

### 1.1 Core Palette

| Token                | Value       | Usage                                |
| -------------------- | ----------- | ------------------------------------ |
| `--bg-canvas`        | `#0b0b14`   | Page background (void)               |
| `--bg-surface`       | `#15151f`   | Primary panels, cards                |
| `--bg-elevated`      | `#1c1c2a`   | Elevated panels, modals              |
| `--text-primary`     | `#edebf5`   | Primary text (ink)                   |
| `--text-secondary`   | `#8b8aa3`   | Secondary/muted text                 |
| `--accent-primary`   | `#22d3ee`   | Primary actions, focus, links (cyan) |
| `--accent-secondary` | `#7c5cff`   | Secondary actions, branding (dusk)   |
| `--border-subtle`    | `#ffffff1a` | Borders, dividers (white/10)         |
| `--color-amber`      | `#ffb454`   | Warnings, pending states             |

### 1.2 State Colors

| Token             | Value     | Usage                             |
| ----------------- | --------- | --------------------------------- |
| `--color-success` | `#22c55e` | Connected, enabled                |
| `--color-warning` | `#f59e0b` | Pending, connecting               |
| `--color-error`   | `#ef4444` | Disconnected, errors, destructive |
| `--color-info`    | `#3b82f6` | Info, neutral actions             |

### 1.3 Semantic Aliases (Tailwind `@theme`)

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
    --color-success: var(--color-success);
    --color-warning: var(--color-warning);
    --color-error: var(--color-error);
    --color-info: var(--color-info);
    --font-sans: var(--font-sans);
}
```

---

## 2. Typography

### 2.1 Font Stack

```css
--font-sans: "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
--font-mono: "JetBrains Mono", "Fira Code", monospace;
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

- Primary: `text-ink` / `text-[var(--text-primary)]`
- Secondary: `text-muted` / `text-[var(--text-secondary)]`
- Accent: `text-cyan` / `text-[var(--accent-primary)]`
- Muted accent: `text-dusk` / `text-[var(--accent-secondary)]`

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

- **Popup width:** 380px (`w-95` = 380px)
- **Popup height:** 430px (`h-[430px]`)
- **Max content width:** 350px (`max-w-55` = 350px in tailwind config)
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
<div className="rounded-2xl border border-white/10 bg-panel-2/60 px-3.5 py-3">
    {/* Content */}
</div>;
```
Variants:

- **Default:** `bg-panel-2/60 border-white/10`
- **Hoverable:** `transition-colors hover:border-dusk/40`
- **Interactive:** `cursor-pointer` + hover variant

### 5.2 ToggleSwitch

```tsx
// Controlled, with motion tap feedback
<motion.button
    whileTap={{ scale: 0.95 }}
    onClick={onChange}
    className={cn(
        "relative h-6 w-11 rounded-full transition-colors",
        checked ? "bg-cyan" : "bg-white/10",
    )}
>
    <motion.span
        animate={{ x: checked ? 24 : 2 }}
        className="h-5 w-5 rounded-full bg-white shadow-lg"
    />
</motion.button>;
```

### 5.3 StatusBadge (Connection State)

```tsx
const variants = {
    live: "bg-green-500/20 text-green-400 border-green-500/30",
    connecting: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    offline: "bg-white/5 text-muted border-white/10",
};
// Class: `inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium`
```

### 5.4 Select (Styled Native)

```tsx
<select className="w-10 h-6 rounded-lg border border-white/10 bg-panel/50 px-2 text-[12px] font-mono text-ink focus:outline-none focus:ring-1 focus:ring-cyan/50 appearance-none cursor-pointer py-1 leading-normal">
```

- Width fixed for known options (intervals: `w-10`)

### 5.5 Link Button (External)

```tsx
<a
    href={url}
    target="_blank"
    rel="noreferrer"
    className="flex items-center justify-between rounded-2xl border border-white/10 bg-panel-2/60 px-3.5 py-2.5 text-[12.5px] font-medium text-ink transition-colors hover:border-dusk/40"
>
    <span className="flex items-center gap-2">
        <Link size={15} className="text-dusk" />
        Label
    </span>
    <ExternalLink size={13} className="text-muted" />
</a>;
```

### 5.6 Destructive Button

```tsx
<motion.button whileTap={{ scale: 0.95 }} className="flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-[11px] font-medium text-red-500 transition-colors hover:bg-red-500/20 shrink-0">
```

### 5.7 InkDivider (Decorative)

```tsx
<div className="relative h-px bg-linear-to-r from-transparent via-white/10 to-transparent" />;
```

---

## 6. Popup-Specific Layout

### 6.1 Shell Structure

```tsx
<div className="flex min-h-115 flex-col pb-4">
    <Header /> // Fixed top
    <InkDivider className="mt-2 px-5" /> // Divider
    <div className="relative mt-4 flex flex-col overflow-hidden px-5">
        <AnimatePresence>
            {" "}
            // View switcher
            {view === "home" ? <HomeView /> : <SettingsView />}
        </AnimatePresence>
    </div>
    <div className="mt-auto pt-6 text-center text-[10.5px] text-muted/70">
        AniKehai · v{version}
    </div>
</div>;
```

### 6.2 Home View (Now Playing / Idle)

```tsx
<div className="flex flex-1 flex-col justify-center pt-2">
  {currentAnime ? <NowPlayingCard /> : <IdlePanel />}
  <div className="mt-4 flex flex-col gap-3">
    <ToggleSwitch label="Go Incognito" ... />
    <ToggleSwitch label="Hide Activity" ... />
  </div>
</div>
```

### 6.3 NowPlayingCard

- **Cover:** 112x160px (`h-28 w-20`), rounded-xl, object-cover
- **Fallback:** "No cover art yet" centered in panel-2
- **Title:** 13px bold, line-clamp-2
- **Episode:** 11px muted, line-clamp-2
- **Status Pill:** 9px icon + 9px mono text, rounded-full, bg-black/55, backdrop-blur-sm

### 6.4 IdlePanel

- Ghost icon 26px, muted
- "Nothing's playing" 13px medium ink/80
- Description 11px muted, max-w-55, centered

---

## 7. Welcome & Changelog Pages (Shared)

### 7.1 Global CSS Import

```html
<!-- welcome.html / changelog.html -->
<link rel="stylesheet" href="/global.css" />
```
`global.css` contains all semantic tokens + base styles.

### 7.2 Page Container

```tsx
<div className="min-h-screen bg-void text-ink font-sans flex flex-col">
    <main className="flex-1 max-w-md mx-auto w-full px-5 py-10">
        {/* Step content */}
    </main>
</div>;
```

### 7.3 Step Wizard (Welcome)

- **Progress indicator:** 2 steps, cyan/dusk gradient line
- **Step card:** Panel-2, rounded-2xl, p-6
- **Primary CTA:** Full width, h-11, bg-cyan, text-void, font-medium
- **Secondary:** Ghost, text-muted, hover:text-ink

### 7.4 Changelog List

- **Version header:** `text-[10px] font-semibold text-muted/70 uppercase tracking-wide`
- **Entry card:** Panel-2, rounded-xl, p-4, gap-3
- **Title:** 13px bold ink
- **Date:** 11px muted
- **Changes:** `text-[11px] text-muted/80 space-y-1.5` with `•` bullets

---

## 8. Dark Mode Only

- **No light mode support** — Extension is dark-only
- `color-scheme: dark` on `:root`
- All tokens optimized for dark backgrounds
- `prefers-color-scheme: light` → no changes (stay dark)

---

## 9. Accessibility

- **Focus visible:** `focus:outline-none focus:ring-2 focus:ring-cyan/50 focus:ring-offset-2 focus:ring-offset-void`
- **Semantic HTML:** `<button>`, `<select>`, `<a>`, `<h1-3>`, `<main>`, `<section>`
- **ARIA:** `aria-label` on icon-only buttons, `role="img"` on avatar fallback
- **Reduced motion:** `@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }`

---

## 10. Token Reference (Quick Copy)

```css
:root {
    --bg-canvas: #0b0b14;
    --bg-surface: #15151f;
    --bg-elevated: #1c1c2a;
    --text-primary: #edebf5;
    --text-secondary: #8b8aa3;
    --accent-primary: #22d3ee;
    --accent-secondary: #7c5cff;
    --border-subtle: #ffffff1a;
    --color-amber: #ffb454;
    --color-success: #22c55e;
    --color-warning: #f59e0b;
    --color-error: #ef4444;
    --color-info: #3b82f6;
    --font-sans: "Inter", system-ui, sans-serif;
    --font-mono: "JetBrains Mono", monospace;
    --radius-sm: 8px;
    --radius-md: 12px;
    --radius-lg: 16px;
    --radius-xl: 20px;
    --duration-fast: 150ms;
    --duration-normal: 220ms;
    --duration-slow: 300ms;
}
```

---

_End of DESIGN.md — Update when design evolves. All UI must reference these tokens._
