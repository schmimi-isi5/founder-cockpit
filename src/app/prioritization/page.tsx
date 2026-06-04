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

const HORIZON_TABS: { value: HorizonType; label: string; description: string }[] = [
  { value: 'delivery', label: 'Lieferung', description: 'Was brennt jetzt? Projektrisiken & Deadlines.' },
  { value: 'margin', label: 'Marge', description: 'Was bringt mehr Ertrag? Effizienz & Upsell.' },
  { value: 'exit', label: 'Exit', description: 'Was steigert den Unternehmenswert?' },
]

const STATUS_CONFIG = {
  open: { label: 'Offen', colorClass: 'text-muted-foreground/50' },
  'in-progress': { label: 'In Arbeit', colorClass: 'text-sky-400' },
  blocked: { label: 'Blockiert', colorClass: 'text-red-400' },
  done: { label: 'Erledigt', colorClass: 'text-emerald-400' },
}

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
      <span className="text-sm font-semibold text-muted-foreground/30 tabular-nums pt-0.5">
        {rank}.
      </span>

      <div className="min-w-0">
        <div className="flex items-start gap-2 flex-wrap">
          <span className="text-sm font-medium text-foreground leading-snug">{task.title}</span>
          {task.status === 'blocked' && (
            <span className="flex items-center gap-1 text-[10px] font-medium text-red-400 border border-red-400/25 bg-red-400/8 px-1.5 py-0.5 rounded">
              <AlertCircle className="h-2.5 w-2.5" />
              Blockiert
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground/70 mt-1 leading-relaxed italic">
          {task.reasoning}
        </p>

        <div className="flex items-center gap-3 mt-1.5">
          {project && (
            <span className="text-[11px] text-muted-foreground/50">{project.client}</span>
          )}
          <span className="text-[11px] text-muted-foreground/40">·</span>
          <span className={cn('text-[11px]', statusConfig.colorClass)}>{statusConfig.label}</span>
          {task.blockedBy && (
            <>
              <span className="text-[11px] text-muted-foreground/40">·</span>
              <span className="text-[11px] text-muted-foreground/50">Wartet auf: {task.blockedBy}</span>
            </>
          )}
        </div>
      </div>

      <div className="text-right space-y-1.5 shrink-0">
        <div
          className={cn(
            'text-xs font-semibold tabular-nums',
            task.compositeScore >= 75 ? 'text-amber-400' : 'text-muted-foreground/60'
          )}
        >
          {task.compositeScore}
        </div>
        <div
          className={cn(
            'flex items-center gap-1 text-[11px] justify-end',
            isUrgent ? 'text-red-400' : 'text-muted-foreground/50'
          )}
        >
          <Clock className="h-2.5 w-2.5" />
          {formatDueDate(task.dueDate)}
        </div>
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground/40 justify-end">
          ~{task.estimatedHours}h
        </div>
      </div>
    </div>
  )
}

export default function PrioritizationPage() {
  const [horizon, setHorizon] = useState<HorizonType>('delivery')
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [taskStatuses, setTaskStatuses] = useState<Record<string, Task['status']>>({})

  const activeTab = HORIZON_TABS.find((t) => t.value === horizon)!
  const sortedTasks = sortTasksByHorizon(
    tasks.filter((t) => t.status !== 'done'),
    horizon
  )

  return (
    <div className="px-8 py-8 space-y-6">
      <div>
        <h1
          className="text-3xl font-semibold tracking-tight"
          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
        >
          Priorisierungs-Workbench
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          KI-gestützte Priorisierung nach Horizont — was zählt jetzt wirklich?
        </p>
      </div>

      {/* Horizon Tabs */}
      <div className="flex gap-0 border border-border/40 rounded-lg p-1 bg-muted/20 w-fit">
        {HORIZON_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setHorizon(tab.value)}
            className={cn(
              'px-4 py-2 text-sm rounded-md transition-all',
              horizon === tab.value
                ? 'bg-card text-foreground font-medium border border-border/50'
                : 'text-muted-foreground/60 hover:text-muted-foreground'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Active horizon explanation */}
      <div className="flex items-start gap-3 px-4 py-3 rounded-lg bg-muted/20 border border-border/30">
        <TrendingUp className="h-4 w-4 text-muted-foreground/40 mt-0.5 shrink-0" />
        <p className="text-sm text-muted-foreground">{activeTab.description}</p>
      </div>

      {/* Score legend */}
      <div className="flex items-center gap-6 text-[11px] text-muted-foreground/50">
        <div className="flex items-center gap-1.5">
          <ArrowUpDown className="h-3 w-3" />
          <span>Score = gewichtete Kombination aus Exit-, Margen- und Dringlichkeits-Score</span>
        </div>
      </div>

      {/* Task List */}
      <Card className="bg-card border-border/40">
        <CardContent className="px-5 py-0">
          {sortedTasks.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground/50">
              Keine offenen Aufgaben.
            </p>
          ) : (
            <div>
              {/* Header */}
              <div className="grid grid-cols-[2rem_1fr_auto] gap-4 py-3 border-b border-border/40">
                <span />
                <span className="text-[11px] font-semibold text-muted-foreground/40 uppercase tracking-wide">
                  Aufgabe
                </span>
                <span className="text-[11px] font-semibold text-muted-foreground/40 uppercase tracking-wide text-right">
                  Score
                </span>
              </div>

              {sortedTasks.map((task, i) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  rank={i + 1}
                  onClick={() => setSelectedTask(task)}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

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
    </div>
  )
}
