'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, TrendingUp, Clock, ArrowRight, Zap, CheckCircle2 } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { dailyBriefing } from '@/data/daily-briefing'
import { signals } from '@/data/signals'
import { projects } from '@/data/projects'
import { tasks } from '@/data/tasks'
import { cn } from '@/lib/utils'
import type { HorizonType, PriorityLevel, SignalSeverity, BriefingItem, BwaSnapshot } from '@/lib/types'
import { getActiveSnapshot } from '@/lib/bwa-storage'
import { calcYoYGrowth } from '@/lib/bwa-scoring'

const HORIZON_LABEL: Record<HorizonType, string> = {
  exit: 'Exit',
  margin: 'Marge',
  delivery: 'Lieferung',
}

const HORIZON_COLOR: Record<HorizonType, string> = {
  exit: 'text-amber-400 border-amber-400/30 bg-amber-400/8',
  margin: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/8',
  delivery: 'text-sky-400 border-sky-400/30 bg-sky-400/8',
}

const SEVERITY_CONFIG: Record<
  SignalSeverity,
  { icon: typeof AlertTriangle; color: string; label: string }
> = {
  critical: { icon: AlertTriangle, color: 'text-red-400', label: 'Kritisch' },
  warning: { icon: AlertTriangle, color: 'text-amber-400', label: 'Warnung' },
  info: { icon: AlertTriangle, color: 'text-sky-400', label: 'Info' },
  positive: { icon: TrendingUp, color: 'text-emerald-400', label: 'Chance' },
}

function HorizonBadge({ horizon }: { horizon: HorizonType }) {
  return (
    <span
      className={cn(
        'inline-flex items-center text-[10px] font-medium px-1.5 py-0.5 rounded border tracking-wide uppercase',
        HORIZON_COLOR[horizon]
      )}
    >
      {HORIZON_LABEL[horizon]}
    </span>
  )
}

function PriorityDot({ priority }: { priority: PriorityLevel }) {
  return (
    <span
      className={cn('h-1.5 w-1.5 rounded-full shrink-0', {
        'bg-red-400': priority === 'high',
        'bg-amber-400': priority === 'medium',
        'bg-muted-foreground/40': priority === 'low',
      })}
    />
  )
}

function BriefingCard({ item }: { item: BriefingItem }) {
  const content = (
    <div className="flex items-start gap-3 py-3 group">
      <PriorityDot priority={item.priority} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-foreground leading-snug">{item.title}</span>
          {item.dueToday && (
            <span className="text-[10px] font-semibold text-red-400 uppercase tracking-wide">
              Heute
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed line-clamp-2">
          {item.description}
        </p>
        <div className="flex items-center gap-2 mt-1.5">
          <HorizonBadge horizon={item.horizon} />
          {item.projectName && (
            <span className="text-[11px] text-muted-foreground/60">{item.projectName}</span>
          )}
        </div>
      </div>
      {item.actionHref && (
        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-muted-foreground shrink-0 transition-colors mt-0.5" />
      )}
    </div>
  )

  if (item.actionHref) {
    return <Link href={item.actionHref}>{content}</Link>
  }
  return content
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return 'Guten Morgen'
  if (hour >= 12 && hour < 18) return 'Guten Tag'
  return 'Guten Abend'
}

function formatEuro(amount: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatPeriod(period: string): string {
  const [year, month] = period.split('-')
  return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('de-DE', {
    month: 'long',
    year: 'numeric',
  })
}

export default function DailyCockpitPage() {
  const [bwaSnapshot, setBwaSnapshot] = useState<BwaSnapshot | null>(null)

  useEffect(() => {
    setBwaSnapshot(getActiveSnapshot())
  }, [])

  const now = new Date()
  const today = now.toLocaleDateString('de-DE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const greeting = getGreeting()

  const unreadSignals = signals.filter((s) => !s.isRead)
  const criticalSignals = signals.filter((s) => s.severity === 'critical' && !s.isActioned)
  const activeProjects = projects.filter((p) => p.status !== 'completed')
  const openTasks = tasks.filter((t) => t.status !== 'done')
  const todayTasks = dailyBriefing.items.filter((i) => i.dueToday)

  return (
    <div className="px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-baseline gap-3 mb-2">
          <span
            className="text-lg font-medium"
            style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--accent)' }}
          >
            {greeting},
          </span>
          <span className="text-xs text-muted-foreground/50 uppercase tracking-widest">{today}</span>
        </div>
        <h1
          className="text-4xl font-semibold tracking-tight"
          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', lineHeight: '1.15' }}
        >
          {dailyBriefing.headline}
        </h1>
        <p className="mt-3 text-muted-foreground leading-relaxed max-w-2xl" style={{ fontSize: '0.9375rem' }}>
          {dailyBriefing.summary}
        </p>
      </div>

      {/* Hero: Top Priority */}
      <Link href={dailyBriefing.topPriority.actionHref ?? '/prioritization'} className="block">
        <Card className="bg-card border-border/40 hover:border-border/60 cursor-pointer"
          style={{ borderLeft: '3px solid var(--accent)' }}>
          <CardContent className="px-6 py-5">
            <div className="flex items-start justify-between gap-6">
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/50 mb-2">
                  Priorität 1 heute
                </p>
                <h2
                  className="text-xl font-semibold leading-snug"
                  style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                >
                  {dailyBriefing.topPriority.title}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-xl">
                  {dailyBriefing.topPriority.description}
                </p>
              </div>
              <div className="shrink-0 flex flex-col items-end gap-2 pt-1">
                <span
                  className="text-xs font-semibold px-2.5 py-1 rounded-md"
                  style={{
                    backgroundColor: 'color-mix(in oklch, var(--accent) 15%, transparent)',
                    color: 'var(--accent)',
                  }}
                >
                  {dailyBriefing.topPriority.dueToday ? 'Heute fällig' : 'Diese Woche'}
                </span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground/50">
                  {dailyBriefing.topPriority.actionLabel ?? 'Öffnen'}
                  <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>

      {/* Secondary KPI Strip — intentionally more space after hero card */}
      <div className="mt-12 grid grid-cols-4 gap-3">
        {[
          {
            label: 'Aktive Projekte',
            value: activeProjects.length,
            sub: `${projects.filter((p) => p.status === 'critical').length} kritisch`,
            href: '/portfolio',
            alert: projects.some((p) => p.status === 'critical'),
          },
          {
            label: 'Offene Aufgaben',
            value: openTasks.length,
            sub: `${todayTasks.length} heute fällig`,
            href: '/prioritization',
            alert: todayTasks.length > 0,
          },
          {
            label: 'Neue Signale',
            value: unreadSignals.length,
            sub: `${criticalSignals.length} kritisch`,
            href: '/signals',
            alert: criticalSignals.length > 0,
          },
          {
            label: 'Unternehmenswert',
            value: '2,76 Mio. €',
            sub: '+12% vs. Vorquartal',
            href: '/enterprise-value',
            alert: false,
          },
        ].map(({ label, value, sub, href, alert }) => (
          <Link key={href} href={href}>
            <div className="px-4 py-3 rounded-lg border border-border/30 bg-card/50 hover:border-border/60 cursor-pointer">
              <p className="text-[11px] text-muted-foreground/50 uppercase tracking-widest leading-none truncate">
                {label}
              </p>
              <p className="text-xl font-semibold tabular-nums font-display mt-1.5 leading-none">{value}</p>
              <p className={cn('text-[11px] mt-1 leading-none', alert ? 'text-amber-400' : 'text-muted-foreground/40')}>
                {sub}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {bwaSnapshot && (() => {
        const yoy = calcYoYGrowth(bwaSnapshot)
        return (
          <div className="mt-6 px-5 py-4 rounded-lg bg-amber-400/6 border border-amber-400/20">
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
                  {formatEuro(bwaSnapshot.umsatzMtd)}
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

      <div className="mt-8 grid grid-cols-3 gap-6">
        {/* Top Priority */}
        <div className="col-span-2 space-y-6">
          {/* Today's Briefing */}
          <Card className="bg-card border-border/40">
            <CardHeader className="pb-0 pt-5 px-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                  Heute im Fokus
                </h2>
                <Link
                  href="/prioritization"
                  className="text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors flex items-center gap-1"
                >
                  Alle <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </CardHeader>
            <CardContent className="px-5 pt-2 pb-4">
              <div className="divide-y divide-border/40">
                {dailyBriefing.items.map((item) => (
                  <BriefingCard key={item.id} item={item} />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Active Projects Overview */}
          <Card className="bg-card border-border/40">
            <CardHeader className="pb-0 pt-5 px-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                  Projektübersicht
                </h2>
                <Link
                  href="/portfolio"
                  className="text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors flex items-center gap-1"
                >
                  Portfolio <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </CardHeader>
            <CardContent className="px-5 pt-3 pb-4">
              <div className="space-y-3">
                {activeProjects.map((project) => (
                  <Link key={project.id} href={`/projects/${project.id}`}>
                    <div className="flex items-center gap-3 py-2 group">
                      <div
                        className={cn('h-1.5 w-1.5 rounded-full shrink-0', {
                          'bg-red-400': project.status === 'critical',
                          'bg-amber-400': project.status === 'at-risk',
                          'bg-emerald-400': project.status === 'on-track',
                          'bg-muted-foreground/30': project.status === 'completed',
                        })}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-foreground truncate">
                            {project.name}
                          </span>
                          <span className="text-xs text-muted-foreground/50 shrink-0 tabular-nums">
                            {project.progress}%
                          </span>
                        </div>
                        <div className="mt-1 h-1 bg-muted/60 rounded-full overflow-hidden">
                          <div
                            className={cn('h-full rounded-full transition-all', {
                              'bg-red-400': project.status === 'critical',
                              'bg-amber-400': project.status === 'at-risk',
                              'bg-emerald-400': project.status === 'on-track',
                            })}
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                      </div>
                      <HorizonBadge horizon={project.horizon} />
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Signals */}
          <Card className="bg-card border-border/40">
            <CardHeader className="pb-0 pt-5 px-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                  Signale
                </h2>
                <Link
                  href="/signals"
                  className="text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors flex items-center gap-1"
                >
                  Alle <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </CardHeader>
            <CardContent className="px-5 pt-2 pb-4">
              <div className="space-y-3">
                {signals.slice(0, 4).map((signal) => {
                  const config = SEVERITY_CONFIG[signal.severity]
                  const Icon = config.icon
                  return (
                    <Link key={signal.id} href="/signals">
                      <div className="flex items-start gap-2.5 py-1.5 group">
                        <Icon className={cn('h-3.5 w-3.5 shrink-0 mt-0.5', config.color)} />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-foreground leading-snug line-clamp-2">
                            {signal.title}
                          </p>
                          <p className="text-[11px] text-muted-foreground/50 mt-0.5">
                            {config.label} · {signal.source}
                          </p>
                        </div>
                        {!signal.isRead && (
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0 mt-1" />
                        )}
                      </div>
                    </Link>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Quick Navigation */}
          <Card className="bg-card border-border/40">
            <CardHeader className="pb-0 pt-5 px-5">
              <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                Module
              </h2>
            </CardHeader>
            <CardContent className="px-5 pt-2 pb-4">
              <div className="space-y-1">
                {[
                  { href: '/prioritization', label: 'Priorisierungs-Workbench', icon: Zap },
                  { href: '/decisions', label: 'Decision Journal', icon: CheckCircle2 },
                  { href: '/founder-index', label: 'Independence Index', icon: TrendingUp },
                  { href: '/enterprise-value', label: 'Enterprise Value', icon: TrendingUp },
                  { href: '/ask', label: 'Ask Your Business', icon: Zap },
                ].map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className="flex items-center gap-2.5 px-2 py-2 rounded-md hover:bg-muted/40 transition-colors group"
                  >
                    <Icon className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-muted-foreground/70 transition-colors" />
                    <span className="text-xs text-muted-foreground/60 group-hover:text-muted-foreground transition-colors">
                      {label}
                    </span>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
