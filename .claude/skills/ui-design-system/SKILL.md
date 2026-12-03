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
```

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
