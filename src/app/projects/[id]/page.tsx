import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight, Calendar, Users, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { projects } from '@/data/projects'
import { tasks } from '@/data/tasks'
import { signals } from '@/data/signals'
import { formatDueDate } from '@/lib/scoring'
import { cn } from '@/lib/utils'
import type { StatusType, HorizonType } from '@/lib/types'

const STATUS_CONFIG: Record<StatusType, { label: string; color: string; dotColor: string }> = {
  'on-track': { label: 'Im Plan', color: 'text-emerald-400', dotColor: 'bg-emerald-400' },
  'at-risk': { label: 'Gefährdet', color: 'text-amber-400', dotColor: 'bg-amber-400' },
  critical: { label: 'Kritisch', color: 'text-red-400', dotColor: 'bg-red-400' },
  completed: { label: 'Abgeschlossen', color: 'text-muted-foreground/50', dotColor: 'bg-muted-foreground/30' },
}

const HORIZON_LABEL: Record<HorizonType, string> = {
  exit: 'Exit-relevant',
  margin: 'Margen-relevant',
  delivery: 'Lieferfokus',
}

function formatEuro(amount: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function MetricBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11px] text-muted-foreground/60">{label}</span>
        <span className="text-[11px] font-medium tabular-nums">{value}</span>
      </div>
      <div className="h-1 bg-muted/60 rounded-full overflow-hidden">
        <div className={cn('h-full rounded-full', color)} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

interface Props {
  params: Promise<{ id: string }>
}

export default async function ProjectDetailPage({ params }: Props) {
  const { id } = await params
  const project = projects.find((p) => p.id === id)
  if (!project) notFound()

  const projectTasks = tasks.filter((t) => t.projectId === project.id)
  const projectSignals = signals.filter((s) => s.projectId === project.id)
  const statusConfig = STATUS_CONFIG[project.status]
  const budgetUsagePercent = Math.round((project.revenueActual / project.budget) * 100)

  return (
    <div className="px-8 py-8 space-y-8">
      <div>
        <nav className="flex items-center gap-1 text-xs text-muted-foreground/50 mb-3">
          <Link href="/portfolio" className="hover:text-muted-foreground transition-colors">
            Portfolio Radar
          </Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <span className="text-muted-foreground/70 truncate">{project.name}</span>
        </nav>
        <div className="flex items-center gap-3 mb-2 flex-wrap">
          <span className={cn('h-2.5 w-2.5 rounded-full', statusConfig.dotColor)} />
          <span className={cn('text-sm font-medium', statusConfig.color)}>{statusConfig.label}</span>
          <span className="text-muted-foreground/30">·</span>
          <span className="text-sm text-muted-foreground/60">{HORIZON_LABEL[project.horizon]}</span>
        </div>
        <h1
          className="text-3xl font-semibold tracking-tight"
          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
        >
          {project.name}
        </h1>
        <p className="mt-1 text-muted-foreground/70 text-sm">{project.client}</p>
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed max-w-2xl">
          {project.description}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-5">
          <Card className="bg-card border-border/40">
            <CardContent className="px-5 py-5 space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-wide">
                    Projektfortschritt
                  </span>
                  <span className="text-sm font-semibold tabular-nums">{project.progress}%</span>
                </div>
                <div className="h-2 bg-muted/60 rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all', {
                      'bg-red-400': project.status === 'critical',
                      'bg-amber-400': project.status === 'at-risk',
                      'bg-emerald-400': project.status === 'on-track',
                      'bg-muted-foreground/40': project.status === 'completed',
                    })}
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-[11px] text-muted-foreground/50 uppercase tracking-wide mb-1">Budget</p>
                  <p className="text-lg font-semibold tabular-nums">{formatEuro(project.budget)}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground/50 uppercase tracking-wide mb-1">Fakturiert</p>
                  <p
                    className={cn('text-lg font-semibold tabular-nums', {
                      'text-red-400': budgetUsagePercent > 95,
                      'text-amber-400': budgetUsagePercent > 80,
                    })}
                  >
                    {formatEuro(project.revenueActual)}
                  </p>
                  <p className="text-[11px] text-muted-foreground/40 mt-0.5">{budgetUsagePercent}% verbraucht</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground/50 uppercase tracking-wide mb-1">Marge</p>
                  <p className="text-lg font-semibold tabular-nums text-emerald-400">
                    {project.marginPercent}%
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border/40">
                <div className="flex items-center gap-2 text-muted-foreground/60">
                  <Calendar className="h-3.5 w-3.5" />
                  <span className="text-xs">Start: {formatDate(project.startDate)}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground/60">
                  <Calendar className="h-3.5 w-3.5" />
                  <span className="text-xs">Ende: {formatDate(project.endDate)}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground/60">
                  <Users className="h-3.5 w-3.5" />
                  <span className="text-xs">{project.teamSize} Personen im Team</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border/40">
            <CardHeader className="pb-0 pt-5 px-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide">Aufgaben</h2>
            </CardHeader>
            <CardContent className="px-5 pt-3 pb-4">
              {projectTasks.length === 0 ? (
                <p className="text-sm text-muted-foreground/50 py-4">Keine Aufgaben erfasst.</p>
              ) : (
                <div className="divide-y divide-border/30">
                  {projectTasks.map((task) => (
                    <div key={task.id} className="py-3 flex items-start gap-3">
                      <div
                        className={cn('h-1.5 w-1.5 rounded-full shrink-0 mt-1.5', {
                          'bg-red-400': task.status === 'blocked',
                          'bg-sky-400': task.status === 'in-progress',
                          'bg-emerald-400': task.status === 'done',
                          'bg-muted-foreground/30': task.status === 'open',
                        })}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-foreground">{task.title}</span>
                          {task.status === 'blocked' && (
                            <AlertCircle className="h-3.5 w-3.5 text-red-400" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground/60 mt-0.5 leading-relaxed">
                          {task.description}
                        </p>
                        {task.blockedBy && (
                          <p className="text-[11px] text-red-400/70 mt-1">
                            Blockiert durch: {task.blockedBy}
                          </p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[11px] text-muted-foreground/50">
                          {formatDueDate(task.dueDate)}
                        </p>
                        <p className="text-[11px] text-muted-foreground/40 mt-0.5">~{task.estimatedHours}h</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {projectSignals.length > 0 && (
            <Card className="bg-card border-border/40">
              <CardHeader className="pb-0 pt-5 px-5">
                <h2 className="text-sm font-semibold uppercase tracking-wide">Signale & Warnungen</h2>
              </CardHeader>
              <CardContent className="px-5 pt-3 pb-4 space-y-3">
                {projectSignals.map((signal) => (
                  <div
                    key={signal.id}
                    className={cn('px-4 py-3 rounded-lg border', {
                      'bg-red-400/8 border-red-400/20': signal.severity === 'critical',
                      'bg-amber-400/8 border-amber-400/20': signal.severity === 'warning',
                      'bg-emerald-400/8 border-emerald-400/20': signal.severity === 'positive',
                      'bg-sky-400/8 border-sky-400/20': signal.severity === 'info',
                    })}
                  >
                    <p className="text-sm font-medium text-foreground">{signal.title}</p>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {signal.description}
                    </p>
                    <p className="text-xs text-muted-foreground/70 mt-2 font-medium">
                      → {signal.recommendation}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card className="bg-card border-border/40">
            <CardHeader className="pb-0 pt-5 px-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide">Strategischer Score</h2>
            </CardHeader>
            <CardContent className="px-5 pt-3 pb-5 space-y-3">
              <MetricBar label="Exit-Relevanz" value={project.exitRelevance} color="bg-amber-400" />
              <MetricBar label="Margen-Impact" value={project.marginImpact} color="bg-emerald-400" />
              <MetricBar
                label="Lieferrisiko"
                value={project.deliveryRisk}
                color={
                  project.deliveryRisk > 70
                    ? 'bg-red-400'
                    : project.deliveryRisk > 40
                      ? 'bg-amber-400'
                      : 'bg-sky-400'
                }
              />
            </CardContent>
          </Card>

          <Card className="bg-card border-border/40">
            <CardContent className="px-5 py-4">
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] text-muted-foreground/60 border border-border/30 px-2 py-1 rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
