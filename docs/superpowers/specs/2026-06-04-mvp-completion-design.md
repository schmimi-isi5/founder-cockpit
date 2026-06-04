# Design Spec — MVP Completion: 4 Features

**Date:** 2026-06-04
**Status:** Approved
**Scope:** Four UI features completing the Founder Cockpit MVP prototype for UX validation.

---

## 1. Context

The Founder Cockpit is a Next.js 14+ App Router prototype with mock data, targeting B2B entrepreneurs planning an exit. The app has 8 module pages, a persistent sidebar, and a warm light theme (just implemented). This spec covers the four remaining features needed to reach UX-validation readiness.

**Tech stack:** Next.js 14+, Tailwind CSS v4, shadcn/ui, TypeScript strict, German UI strings.

**shadcn components already installed:** `sheet`, `dialog`.
**shadcn components to install:** `command` (for Cmd+K feature — `npx shadcn@latest add command`).

---

## 2. Feature 1 — Task Detail Side-Sheet

### What
Clicking any task row in `/prioritization` opens a right-side sheet showing full task detail and allowing status change.

### Trigger
- Click anywhere on the task row in `TaskRow` component
- Sheet opens without navigation (stays on `/prioritization`)

### Sheet anatomy (top to bottom)
1. **Header bar** — Horizon badge · Status pill · Due date · Estimated hours. Close button top-right.
2. **Title** — `task.title`, large, Instrument Serif.
3. **Description block** — `task.description` as body text.
4. **"Warum jetzt?" section** — `task.reasoning` in italic, preceded by a small amber label "KI-Begründung".
5. **Score block** — three numeric columns side by side (Exit / Marge / Dringlichkeit), composite score large on the right, separated by a vertical rule.
6. **Status section** — four pill-buttons: Offen · In Arbeit · Blockiert · Erledigt. Active state highlighted. State managed locally via `useState` in the page component (mock interaction, no persistence).

### Width & placement
- `<Sheet side="right">` with `className="w-[480px]"` (fixed, not percentage — avoids layout shift on widescreen).
- Content scrollable if it overflows.

### Implementation notes
- `prioritization/page.tsx` is already `'use client'` — add `selectedTask: Task | null` and `setSelectedTask` state.
- `TaskRow` receives an `onClick` prop.
- Sheet uses shadcn `<Sheet>`, `<SheetContent>`, `<SheetHeader>` primitives.
- Status change updates local state only (no data layer in MVP).

---

## 3. Feature 2 — Portfolio: Enhanced List with Mini-Bars

### What
Replace the current single progress bar per project row with three mini-bars showing Exit · Marge · Lieferrisiko dimensions.

### Row structure (updated)
```
[Status dot] Project name                          [Horizon badge]
             [Mini-bar: Exit ██░░] [Mini-bar: Marge ████] [Mini-bar: Risiko █░░░]
             Client · Budget · End date
```

### Mini-bar spec
- Height: `3px`, border-radius full.
- Width: proportional to score (0–100), using `style={{ width: \`${score}%\` }}`.
- Colors:
  - Exit → amber (`bg-amber-400`)
  - Marge → emerald (`bg-emerald-400`)
  - Lieferrisiko → sky or red depending on value (>60 = `bg-red-400`, else `bg-sky-400`)
- Label above each bar: 8px uppercase, `text-muted-foreground/40`.

### Data
Uses existing `project.exitRelevance`, `project.marginImpact`, `project.deliveryRisk` fields — all already in the `Project` type and mock data.

### Removes
The current single `<Progress>` bar component import and usage in `portfolio/page.tsx`.

---

## 4. Feature 3 — Breadcrumbs in Detail Views

### What
A single-line breadcrumb path above the page `<h1>` in `/projects/[id]`.

### Markup
```
Portfolio Radar  →  Bauer Metallbau GmbH
```
- "Portfolio Radar" is a `<Link href="/portfolio">` in `text-muted-foreground/50 hover:text-muted-foreground`.
- Arrow `→` is a static `<ChevronRight className="h-3 w-3" />` icon.
- Project name is plain text in `text-muted-foreground/70`.
- Entire breadcrumb row: `flex items-center gap-1.5 text-xs mb-3`.

### Scope
Only `/projects/[id]/page.tsx`. Other detail-level pages (individual decisions, signals) are accessed via their list pages without a separate URL, so breadcrumbs are not needed elsewhere in MVP.

---

## 5. Feature 4 — Cmd+K Quick-Switcher

### What
A keyboard-triggered command palette for fast navigation between modules and projects.

### Trigger
- `Cmd+K` (Mac) / `Ctrl+K` (Windows) — global keyboard shortcut via `useEffect` on `window`.
- Optional: small "Cmd+K" hint button at the bottom of the Sidebar, above the user avatar row.

### Dialog content
Uses shadcn `<Command>` inside a `<Dialog>`. Two command groups:

**Group 1 — Module (8 entries)**
Each entry: lucide icon + German label, same set as sidebar nav items.

**Group 2 — Projekte (6 entries)**
Each entry: status dot (colored) + project name + horizon badge. Navigates to `/projects/[id]`.

### Behavior
- Keyboard: `↑↓` navigates, `Enter` selects and closes, `Escape` closes.
- Search input filters both groups in real time (shadcn `<CommandInput>` built-in).
- No result: "Keine Ergebnisse" empty state.

### Implementation
- New `components/cockpit/CommandPalette.tsx` — `'use client'` component.
- `isOpen` state managed internally via `useState`, keyboard listener via `useEffect`.
- Mounted in `layout.tsx` alongside `<Sidebar />` so it's globally available.
- Uses `useRouter()` from `next/navigation` for programmatic navigation on select.

---

## 6. Out of Scope (this spec)

- Real data persistence (status changes are mock-only)
- Mobile/responsive layout
- FII historical trajectory modal
- Cmd+K search across tasks, decisions, signals
- Any backend or AI integration

---

## 7. File Impact Summary

| File | Change |
|---|---|
| `src/app/prioritization/page.tsx` | Add sheet state + TaskRow onClick + Sheet component |
| `src/app/portfolio/page.tsx` | Replace Progress bar with three mini-bars |
| `src/app/projects/[id]/page.tsx` | Add breadcrumb row |
| `src/app/layout.tsx` | Mount `<CommandPalette />` (Server Component can import client components) |
| `src/components/cockpit/CommandPalette.tsx` | New `'use client'` component |
| `src/components/navigation/Sidebar.tsx` | Optional Cmd+K hint button |
| _(install)_ | `npx shadcn@latest add command` before Feature 4 |
