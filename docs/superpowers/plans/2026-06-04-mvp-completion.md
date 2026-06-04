# MVP Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Task Detail Side-Sheet, Portfolio Mini-Bars, Breadcrumbs, and Cmd+K Quick-Switcher to complete the Founder Cockpit MVP prototype.

**Architecture:** Four independent UI features, each touching 1–2 files. No new data layer. Status changes in the Sheet are mock-only (local `useState`). The Command palette mounts globally in `layout.tsx` as a client component imported into a Server Component (valid Next.js pattern).

**Tech Stack:** Next.js 14+ App Router, TypeScript strict, Tailwind CSS v4, shadcn/ui, lucide-react. German UI strings throughout.

> **Note on tests:** Per `CLAUDE.md` MVP exception, no test suite required. All verification is manual via `npm run dev`.

---

## File Map

| File | Action | Why |
|---|---|---|
| `src/app/prioritization/page.tsx` | Modify | Add Sheet state + TaskRow onClick + Sheet JSX |
| `src/app/portfolio/page.tsx` | Modify | Replace single progress bar with 3 mini-bars; remove unused `Progress` import |
| `src/app/projects/[id]/page.tsx` | Modify | Replace ArrowLeft back-link with breadcrumb nav |
| `src/app/layout.tsx` | Modify | Import and mount `<CommandPalette />` |
| `src/components/cockpit/CommandPalette.tsx` | Create | Global Cmd+K palette — `'use client'` component |
| `src/components/navigation/Sidebar.tsx` | Modify | Add Cmd+K hint button above user avatar |

---

## Task 1: Task Detail Side-Sheet

**Files:**
- Modify: `src/app/prioritization/page.tsx`

### What changes

The page is already `'use client'`. We add:
1. Two new state variables: `selectedTask` (which task is open) and `taskStatuses` (local status overrides keyed by task ID).
2. `TaskRow` gains an `onClick` prop and `cursor-pointer` styling.
3. A `<Sheet>` renders at the bottom of the page, driven by `selectedTask`.

- [ ] **Step 1: Add Sheet imports at top of file**

Replace the existing import block in `src/app/prioritization/page.tsx`. Add Sheet imports after the existing card import:

```tsx
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
```

Full updated import block (lines 1–10):
```tsx
'use client'

import { useState } from 'react'
import { AlertCircle, Clock, TrendingUp, ArrowUpDown } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { tasks } from '@/data/tasks'
import { projects } from '@/data/projects'
import { sortTasksByHorizon, formatDueDate, getDaysUntilDue } from '@/lib/scoring'
import { cn } from '@/lib/utils'
import type { HorizonType, Task } from '@/lib/types'
```

- [ ] **Step 2: Update TaskRow to accept onClick prop**

Replace the existing `TaskRow` signature and its outer `<div>`:

Old:
```tsx
function TaskRow({ task, rank }: { task: Task; rank: number }) {
  const project = projects.find((p) => p.id === task.projectId)
  const daysUntil = getDaysUntilDue(task.dueDate)
  const isUrgent = daysUntil <= 2
  const statusConfig = STATUS_CONFIG[task.status]

  return (
    <div className="grid grid-cols-[2rem_1fr_auto] gap-4 items-start py-3.5 border-b border-border/30 last:border-0">
```

New:
```tsx
function TaskRow({ task, rank, onClick }: { task: Task; rank: number; onClick: () => void }) {
  const project = projects.find((p) => p.id === task.projectId)
  const daysUntil = getDaysUntilDue(task.dueDate)
  const isUrgent = daysUntil <= 2
  const statusConfig = STATUS_CONFIG[task.status]

  return (
    <div
      className="grid grid-cols-[2rem_1fr_auto] gap-4 items-start py-3.5 border-b border-border/30 last:border-0 cursor-pointer hover:bg-muted/20 rounded-md px-1 -mx-1 transition-colors"
      onClick={onClick}
    >
```

- [ ] **Step 3: Add state and update sortedTasks call in PrioritizationPage**

In `PrioritizationPage`, add state after the existing `useState`:

```tsx
export default function PrioritizationPage() {
  const [horizon, setHorizon] = useState<HorizonType>('delivery')
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [taskStatuses, setTaskStatuses] = useState<Record<string, Task['status']>>({})
```

- [ ] **Step 4: Pass onClick to each TaskRow**

Find the `TaskRow` render call (inside the sortedTasks map) and add `onClick`:

Old:
```tsx
{sortedTasks.map((task, i) => (
  <TaskRow key={task.id} task={task} rank={i + 1} />
))}
```

New:
```tsx
{sortedTasks.map((task, i) => (
  <TaskRow
    key={task.id}
    task={task}
    rank={i + 1}
    onClick={() => setSelectedTask(task)}
  />
))}
```

- [ ] **Step 5: Add Sheet component at end of return, before closing `</div>`**

Add this block immediately before the final `</div>` that closes the page wrapper:

```tsx
      <Sheet open={selectedTask !== null} onOpenChange={(open) => { if (!open) setSelectedTask(null) }}>
        <SheetContent side="right" className="w-[480px] overflow-y-auto">
          {selectedTask && (() => {
            const currentStatus = taskStatuses[selectedTask.id] ?? selectedTask.status
            const horizonLabel: Record<HorizonType, string> = {
              exit: 'Exit',
              margin: 'Marge',
              delivery: 'Lieferung',
            }
            const horizonColor: Record<HorizonType, string> = {
              exit: 'text-amber-400 border-amber-400/30 bg-amber-400/8',
              margin: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/8',
              delivery: 'text-sky-400 border-sky-400/30 bg-sky-400/8',
            }
            const statusLabels: Record<Task['status'], string> = {
              open: 'Offen',
              'in-progress': 'In Arbeit',
              blocked: 'Blockiert',
              done: 'Erledigt',
            }
            return (
              <>
                <SheetHeader className="mb-4">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className={cn(
                      'text-[10px] font-medium px-1.5 py-0.5 rounded border uppercase tracking-wide',
                      horizonColor[selectedTask.horizon]
                    )}>
                      {horizonLabel[selectedTask.horizon]}
                    </span>
                    <span className="text-xs text-muted-foreground/50">
                      {formatDueDate(selectedTask.dueDate)} · ~{selectedTask.estimatedHours}h
                    </span>
                  </div>
                  <SheetTitle
                    className="text-xl font-semibold leading-snug text-left"
                    style={{ fontFamily: 'var(--font-fraunces), serif' }}
                  >
                    {selectedTask.title}
                  </SheetTitle>
                </SheetHeader>

                {/* Description */}
                <div className="mb-5">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {selectedTask.description}
                  </p>
                </div>

                {/* Reasoning */}
                <div className="mb-5 px-4 py-3 rounded-lg bg-amber-400/6 border border-amber-400/15">
                  <p className="text-[10px] font-semibold text-amber-500/80 uppercase tracking-widest mb-1.5">
                    KI-Begründung
                  </p>
                  <p className="text-sm text-foreground/80 italic leading-relaxed">
                    {selectedTask.reasoning}
                  </p>
                </div>

                {/* Score block */}
                <div className="mb-5 flex items-stretch gap-0 rounded-lg border border-border/40 overflow-hidden">
                  {[
                    { label: 'Exit', value: selectedTask.exitScore, color: 'text-amber-400' },
                    { label: 'Marge', value: selectedTask.marginScore, color: 'text-emerald-400' },
                    { label: 'Dringlichkeit', value: selectedTask.urgencyScore, color: 'text-sky-400' },
                  ].map(({ label, value, color }, idx) => (
                    <div
                      key={label}
                      className={cn(
                        'flex-1 px-3 py-3 text-center',
                        idx < 2 && 'border-r border-border/40'
                      )}
                    >
                      <p className={cn('text-xl font-semibold tabular-nums', color)}>{value}</p>
                      <p className="text-[10px] text-muted-foreground/50 mt-0.5">{label}</p>
                    </div>
                  ))}
                  <div className="flex-1 px-3 py-3 text-center border-l border-border/40 bg-muted/20">
                    <p className="text-xl font-semibold tabular-nums text-foreground">
                      {selectedTask.compositeScore}
                    </p>
                    <p className="text-[10px] text-muted-foreground/50 mt-0.5">Score</p>
                  </div>
                </div>

                {/* Status change */}
                <div>
                  <p className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest mb-2">
                    Status
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {(['open', 'in-progress', 'blocked', 'done'] as Task['status'][]).map((s) => (
                      <button
                        key={s}
                        onClick={() => setTaskStatuses((prev) => ({ ...prev, [selectedTask.id]: s }))}
                        className={cn(
                          'px-3 py-1.5 rounded-md text-xs border transition-colors',
                          currentStatus === s
                            ? 'border-amber-400/50 bg-amber-400/10 text-amber-500 font-medium'
                            : 'border-border/40 text-muted-foreground/60 hover:border-border/70 hover:text-muted-foreground'
                        )}
                      >
                        {statusLabels[s]}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )
          })()}
        </SheetContent>
      </Sheet>
```

- [ ] **Step 6: Verify in browser**

Run `npm run dev` and open `http://localhost:3000/prioritization`. Click any task row — a sheet should slide in from the right showing the task detail. Click status buttons to toggle. Press Escape or click the × to close.

- [ ] **Step 7: Commit**

```bash
git add src/app/prioritization/page.tsx
git commit -m "feat(prioritization): add task detail side-sheet with status toggle"
```

---

## Task 2: Portfolio Mini-Bars

**Files:**
- Modify: `src/app/portfolio/page.tsx`

### What changes

Replace the single progress bar in the right column of each project card with three labeled mini-bars (Exit · Marge · Risiko). Remove the unused `Progress` import.

- [ ] **Step 1: Remove unused Progress import**

In `src/app/portfolio/page.tsx`, remove line 4:

Old:
```tsx
import { Progress } from '@/components/ui/progress'
```

Delete that line entirely. The `Progress` component is imported but never used.

- [ ] **Step 2: Replace the progress bar block with mini-bars**

Find this block in the right column of each project card (inside the `activeProjects.map`):

Old (the entire first `<div>` in the right column, lines ~148–161):
```tsx
                        <div>
                          <p className="text-[11px] text-muted-foreground/50 mb-1">
                            Fortschritt {project.progress}%
                          </p>
                          <div className="h-1.5 bg-muted/60 rounded-full overflow-hidden">
                            <div
                              className={cn('h-full rounded-full', {
                                'bg-red-400': project.status === 'critical',
                                'bg-amber-400': project.status === 'at-risk',
                                'bg-emerald-400': project.status === 'on-track',
                              })}
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                        </div>
```

New:
```tsx
                        <div className="space-y-1.5">
                          {[
                            { label: 'Exit', value: project.exitRelevance, color: 'bg-amber-400' },
                            {
                              label: 'Marge',
                              value: project.marginImpact,
                              color: 'bg-emerald-400',
                            },
                            {
                              label: 'Risiko',
                              value: project.deliveryRisk,
                              color:
                                project.deliveryRisk > 60
                                  ? 'bg-red-400'
                                  : project.deliveryRisk > 35
                                    ? 'bg-amber-400'
                                    : 'bg-sky-400',
                            },
                          ].map(({ label, value, color }) => (
                            <div key={label} className="flex items-center gap-2">
                              <span className="text-[9px] uppercase tracking-wide text-muted-foreground/40 w-7 text-right shrink-0">
                                {label}
                              </span>
                              <div className="flex-1 h-[3px] bg-muted/60 rounded-full overflow-hidden">
                                <div
                                  className={cn('h-full rounded-full', color)}
                                  style={{ width: `${value}%` }}
                                />
                              </div>
                              <span className="text-[9px] tabular-nums text-muted-foreground/40 w-5 text-left shrink-0">
                                {value}
                              </span>
                            </div>
                          ))}
                        </div>
```

- [ ] **Step 3: Verify in browser**

Open `http://localhost:3000/portfolio`. Each active project card should show three mini-bars (Exit / Marge / Risiko) with amber/green/blue-or-red coloring instead of the single grey progress bar.

- [ ] **Step 4: Commit**

```bash
git add src/app/portfolio/page.tsx
git commit -m "feat(portfolio): replace progress bar with exit/marge/risiko mini-bars"
```

---

## Task 3: Breadcrumbs in Project Detail

**Files:**
- Modify: `src/app/projects/[id]/page.tsx`

### What changes

Replace the `ArrowLeft` back-link with a proper breadcrumb: `Portfolio Radar → Project Name`.

- [ ] **Step 1: Update imports — swap ArrowLeft for ChevronRight**

Old:
```tsx
import { ArrowLeft, Calendar, Users, AlertCircle } from 'lucide-react'
```

New:
```tsx
import { ChevronRight, Calendar, Users, AlertCircle } from 'lucide-react'
```

- [ ] **Step 2: Replace back-link with breadcrumb**

Old (lines 67–73):
```tsx
      <Link
        href="/portfolio"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground/50 hover:text-muted-foreground transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Portfolio
      </Link>
```

New:
```tsx
      <nav className="flex items-center gap-1 text-xs text-muted-foreground/50 mb-2">
        <Link href="/portfolio" className="hover:text-muted-foreground transition-colors">
          Portfolio Radar
        </Link>
        <ChevronRight className="h-3 w-3 shrink-0" />
        <span className="text-muted-foreground/70 truncate">{project.name}</span>
      </nav>
```

- [ ] **Step 3: Verify in browser**

Open `http://localhost:3000/portfolio`, click any project. Above the `<h1>` you should see `Portfolio Radar › Projektname`. Clicking "Portfolio Radar" returns to `/portfolio`.

- [ ] **Step 4: Commit**

```bash
git add src/app/projects/[id]/page.tsx
git commit -m "feat(projects): add Portfolio Radar breadcrumb to detail view"
```

---

## Task 4: Cmd+K Quick-Switcher

**Files:**
- Create: `src/components/cockpit/CommandPalette.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `src/components/navigation/Sidebar.tsx`

### Step overview

Install the shadcn `command` component, build the palette component, mount it globally, add a keyboard hint in the sidebar.

- [ ] **Step 1: Install shadcn command component**

```bash
npx shadcn@latest add command
```

Expected: creates `src/components/ui/command.tsx`. Accept any prompts.

- [ ] **Step 2: Create CommandPalette component**

Create `src/components/cockpit/CommandPalette.tsx`:

```tsx
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Radar,
  SlidersHorizontal,
  MessageSquare,
  Activity,
  BookOpen,
  BarChart3,
  TrendingUp,
} from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { projects } from '@/data/projects'
import { cn } from '@/lib/utils'
import type { HorizonType } from '@/lib/types'

const NAV_ITEMS = [
  { href: '/', label: 'Daily Cockpit', icon: LayoutDashboard },
  { href: '/portfolio', label: 'Portfolio Radar', icon: Radar },
  { href: '/prioritization', label: 'Priorisierungs-Workbench', icon: SlidersHorizontal },
  { href: '/ask', label: 'Ask-Your-Business', icon: MessageSquare },
  { href: '/signals', label: 'Signal Monitor', icon: Activity },
  { href: '/decisions', label: 'Decision Journal', icon: BookOpen },
  { href: '/founder-index', label: 'Founder-Independence-Index', icon: BarChart3 },
  { href: '/enterprise-value', label: 'Enterprise Value Drivers', icon: TrendingUp },
]

const STATUS_DOT: Record<string, string> = {
  'on-track': 'bg-emerald-400',
  'at-risk': 'bg-amber-400',
  critical: 'bg-red-400',
  completed: 'bg-muted-foreground/30',
}

const HORIZON_LABEL: Record<HorizonType, string> = {
  exit: 'Exit',
  margin: 'Marge',
  delivery: 'Lieferung',
}

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  function navigate(href: string) {
    setOpen(false)
    router.push(href)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="p-0 gap-0 max-w-lg overflow-hidden">
        <Command>
          <CommandInput placeholder="Suchen oder navigieren…" />
          <CommandList>
            <CommandEmpty>Keine Ergebnisse.</CommandEmpty>

            <CommandGroup heading="Module">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
                <CommandItem
                  key={href}
                  value={label}
                  onSelect={() => navigate(href)}
                >
                  <Icon className="h-4 w-4 mr-2 text-muted-foreground/50 shrink-0" />
                  {label}
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandGroup heading="Projekte">
              {projects.map((project) => (
                <CommandItem
                  key={project.id}
                  value={`${project.name} ${project.client}`}
                  onSelect={() => navigate(`/projects/${project.id}`)}
                >
                  <span
                    className={cn(
                      'h-2 w-2 rounded-full shrink-0 mr-2',
                      STATUS_DOT[project.status]
                    )}
                  />
                  <span className="flex-1 truncate">{project.name}</span>
                  <span className="ml-2 text-[11px] text-muted-foreground/40 shrink-0">
                    {HORIZON_LABEL[project.horizon]}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
```

- [ ] **Step 3: Mount CommandPalette in layout.tsx**

In `src/app/layout.tsx`, add the import and render `<CommandPalette />` alongside `<Sidebar />`:

Add import after existing imports:
```tsx
import { CommandPalette } from '@/components/cockpit/CommandPalette'
```

Update the body JSX:
```tsx
      <body className="h-full flex bg-background text-foreground">
        <TooltipProvider>
          <Sidebar />
          <CommandPalette />
          <main className="flex-1 overflow-y-auto">{children}</main>
        </TooltipProvider>
      </body>
```

- [ ] **Step 4: Add Cmd+K hint button to Sidebar**

In `src/components/navigation/Sidebar.tsx`, add a hint row above the user avatar section.

Find the footer `<div>` (the one containing the Avatar):
```tsx
      <div className="px-4 py-4 border-t border-sidebar-border">
```

Insert this block immediately before it:
```tsx
      <div className="px-4 pb-2">
        <button
          onClick={() => {
            window.dispatchEvent(
              new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true })
            )
          }}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-md border border-sidebar-border/50 text-[11px] text-sidebar-foreground/30 hover:text-sidebar-foreground/60 hover:border-sidebar-border transition-colors"
        >
          <span>Suche & Navigation</span>
          <kbd className="text-[10px] bg-sidebar-accent/50 px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
        </button>
      </div>
```

- [ ] **Step 5: Verify in browser**

Open any page. Press `Ctrl+K` (Windows) or `Cmd+K` (Mac). A dialog should appear with two groups: Module (8 items) and Projekte (6 items). Type to filter. Press `Enter` or click an item to navigate. Press `Escape` to dismiss. Also verify the hint button in the sidebar opens the palette.

- [ ] **Step 6: Commit**

```bash
git add src/components/cockpit/CommandPalette.tsx src/app/layout.tsx src/components/navigation/Sidebar.tsx
git commit -m "feat: add Cmd+K command palette for module and project navigation"
```

---

## Final Check

- [ ] Run `npm run typecheck` — zero errors
- [ ] Run `npm run build` — clean build
- [ ] Smoke-test all 4 features in the browser:
  - `/prioritization` → click task → sheet opens, status toggle works, Escape closes
  - `/portfolio` → mini-bars visible on each project card (amber/green/color-coded)
  - `/portfolio` → click project → breadcrumb shows above title, "Portfolio Radar" link works
  - Any page → `Ctrl+K` → palette opens, search filters, Enter navigates
