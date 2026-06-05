# BWA Daily Cockpit + Portfolio Radar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show real BWA financial data on the Daily Cockpit (new "Finanzielle Lage" card) and Portfolio Radar (compact BWA row), both only visible when a snapshot exists in localStorage.

**Architecture:** Both pages convert from Server Component to `'use client'`, load the newest BWA snapshot via `getActiveSnapshot()` on mount, and conditionally render a new section. No new files — pure additions to two existing pages.

**Tech Stack:** Next.js 14 App Router, TypeScript strict, Tailwind CSS, shadcn/ui Card, `@/lib/bwa-storage`, `@/lib/bwa-scoring`

---

## File Structure

| File | Action |
|---|---|
| `src/app/page.tsx` | Modify: add `'use client'`, BWA state, "Finanzielle Lage" card |
| `src/app/portfolio/page.tsx` | Modify: add `'use client'`, BWA state, compact BWA row |

---

### Task 1: Daily Cockpit — "Finanzielle Lage" BWA-Kachel

**Files:**
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Add `'use client'` and imports**

At the very top of `src/app/page.tsx`, replace:
```tsx
import Link from 'next/link'
```
with:
```tsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
```

After the existing imports block (after `import type { HorizonType, PriorityLevel, SignalSeverity, BriefingItem } from '@/lib/types'`), add:
```tsx
import { getActiveSnapshot } from '@/lib/bwa-storage'
import { calcYoYGrowth } from '@/lib/bwa-scoring'
import type { BwaSnapshot } from '@/lib/types'
```

- [ ] **Step 2: Add `formatPeriod` helper**

After the existing `getGreeting` function (around line 100), add:
```tsx
function formatPeriod(period: string): string {
  const [year, month] = period.split('-')
  return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('de-DE', {
    month: 'long',
    year: 'numeric',
  })
}
```

- [ ] **Step 3: Add BWA state to the component**

Inside `DailyCockpitPage`, add state and effect right after the opening of the function, before `const now = new Date()`:
```tsx
const [bwaSnapshot, setBwaSnapshot] = useState<BwaSnapshot | null>(null)

useEffect(() => {
  setBwaSnapshot(getActiveSnapshot())
}, [])
```

- [ ] **Step 4: Insert the "Finanzielle Lage" card**

Find the line:
```tsx
      <div className="mt-8 grid grid-cols-3 gap-6">
```
Insert the following block **directly before** it:
```tsx
      {bwaSnapshot && (() => {
        const yoy = calcYoYGrowth(bwaSnapshot)
        return (
          <div className="mt-6 px-5 py-4 rounded-lg bg-amber-400/6 border border-amber-400/25">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-500/80">
                Finanzielle Lage · BWA {formatPeriod(bwaSnapshot.period)}
              </span>
              <Link href="/finanzdaten" className="text-[10px] text-amber-500 font-medium">
                → Finanzdaten
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-6">
              <div>
                <p className="text-[10px] text-muted-foreground/50 uppercase tracking-widest mb-1">Umsatz MTD</p>
                <p className="text-lg font-semibold tabular-nums">
                  {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(bwaSnapshot.umsatzMtd)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground/50 uppercase tracking-widest mb-1">EBIT-Marge YTD</p>
                <p className={`text-lg font-semibold tabular-nums ${
                  bwaSnapshot.ebitMarginPercent >= 15 ? 'text-emerald-400' :
                  bwaSnapshot.ebitMarginPercent >= 8 ? 'text-amber-400' : 'text-red-400'
                }`}>
                  {bwaSnapshot.ebitMarginPercent.toFixed(1).replace('.', ',')} %
                </p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground/50 uppercase tracking-widest mb-1">YoY-Wachstum</p>
                <p className={`text-lg font-semibold tabular-nums ${
                  yoy > 0 ? 'text-emerald-400' : yoy < 0 ? 'text-red-400' : 'text-muted-foreground/60'
                }`}>
                  {yoy > 0 ? '↑ +' : yoy < 0 ? '↓ ' : '→ '}{Math.abs(yoy).toFixed(0)} %
                </p>
              </div>
            </div>
          </div>
        )
      })()}

```

- [ ] **Step 5: Type-check**

```
npm run typecheck
```
Expected: no errors

- [ ] **Step 6: Commit**

```
git add src/app/page.tsx
git commit -m "feat(bwa): add Finanzielle Lage card to Daily Cockpit"
```

---

### Task 2: Portfolio Radar — kompakte BWA-Zeile

**Files:**
- Modify: `src/app/portfolio/page.tsx`

- [ ] **Step 1: Add `'use client'` and imports**

At the very top of `src/app/portfolio/page.tsx`, replace:
```tsx
import Link from 'next/link'
```
with:
```tsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
```

After `import type { StatusType, HorizonType } from '@/lib/types'`, add:
```tsx
import { getActiveSnapshot } from '@/lib/bwa-storage'
import { calcYoYGrowth } from '@/lib/bwa-scoring'
import type { BwaSnapshot } from '@/lib/types'
```

- [ ] **Step 2: Add `formatPeriod` helper**

After the existing `formatDate` function, add:
```tsx
function formatPeriod(period: string): string {
  const [year, month] = period.split('-')
  return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('de-DE', {
    month: 'long',
    year: 'numeric',
  })
}
```

- [ ] **Step 3: Add BWA state to the component**

Inside `PortfolioPage`, add state and effect right after `const avgMargin = ...`:
```tsx
const [bwaSnapshot, setBwaSnapshot] = useState<BwaSnapshot | null>(null)

useEffect(() => {
  setBwaSnapshot(getActiveSnapshot())
}, [])
```

- [ ] **Step 4: Insert the BWA-Zeile**

Find the comment and opening div:
```tsx
      {/* Project Grid */}
      <div className="space-y-3">
```
Insert the following block **directly before** it:
```tsx
      {bwaSnapshot && (() => {
        const yoy = calcYoYGrowth(bwaSnapshot)
        return (
          <div className="flex items-center gap-4 px-5 py-3 rounded-lg bg-amber-400/6 border border-amber-400/20 text-sm">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-500/70 shrink-0">
              BWA {formatPeriod(bwaSnapshot.period)}
            </span>
            <div className="h-3 w-px bg-border/40 shrink-0" />
            <div className="flex items-center gap-6 flex-1 flex-wrap">
              <div>
                <span className="text-[10px] text-muted-foreground/50">Umsatz YTD </span>
                <span className="text-xs font-semibold tabular-nums">
                  {formatEuro(bwaSnapshot.umsatzYtd)}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground/50">EBIT-Marge </span>
                <span className={`text-xs font-semibold tabular-nums ${
                  bwaSnapshot.ebitMarginPercent >= 15 ? 'text-emerald-400' :
                  bwaSnapshot.ebitMarginPercent >= 8 ? 'text-amber-400' : 'text-red-400'
                }`}>
                  {bwaSnapshot.ebitMarginPercent.toFixed(1).replace('.', ',')} %
                </span>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground/50">YoY </span>
                <span className={`text-xs font-semibold tabular-nums ${
                  yoy > 0 ? 'text-emerald-400' : yoy < 0 ? 'text-red-400' : 'text-muted-foreground/60'
                }`}>
                  {yoy > 0 ? '+' : ''}{yoy.toFixed(0)} %
                </span>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground/50">Personalkosten YTD </span>
                <span className="text-xs font-semibold tabular-nums">
                  {formatEuro(bwaSnapshot.personalkostenYtd)}
                </span>
              </div>
            </div>
            <Link href="/finanzdaten" className="text-[10px] text-amber-500 font-medium shrink-0">
              → Finanzdaten
            </Link>
          </div>
        )
      })()}

```

- [ ] **Step 5: Type-check and build**

```
npm run typecheck
```
Expected: no errors

```
npm run build
```
Expected: successful build

- [ ] **Step 6: Commit**

```
git add src/app/portfolio/page.tsx
git commit -m "feat(bwa): add compact BWA row to Portfolio Radar"
```

---

## Self-Review Checklist

**Spec coverage:**
- [x] Daily Cockpit `'use client'` + BWA state — Task 1
- [x] "Finanzielle Lage" Kachel mit Umsatz MTD, EBIT-Marge, YoY — Task 1
- [x] Amber-Border, nur bei vorhandenem Snapshot — Task 1
- [x] Portfolio Radar `'use client'` + BWA state — Task 2
- [x] Kompakte BWA-Zeile mit Umsatz YTD, EBIT-Marge, YoY, Personalkosten — Task 2
- [x] Zwischen KPI-Strip und Projektliste — Task 2
- [x] Kein Empty-State / Upload-Prompt auf beiden Seiten — beide Tasks

**Out of scope (correctly excluded):**
- Änderung bestehender KPI-Kacheln
- Upload-Prompt ohne BWA
- Historischer Verlauf
