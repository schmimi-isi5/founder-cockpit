'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowRight, Users, Calendar } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { projects } from '@/data/projects'
import { cn } from '@/lib/utils'
import type { StatusType, HorizonType } from '@/lib/types'
import { getActiveSnapshot } from '@/lib/bwa-storage'
import { calcYoYGrowth } from '@/lib/bwa-scoring'
import type { BwaSnapshot } from '@/lib/types'

const STATUS_CONFIG: Record<StatusType, { label: string; color: string; dotColor: string }> = {
  'on-track': { label: 'Im Plan', color: 'text-emerald-400', dotColor: 'bg-emerald-400' },
  'at-risk': { label: 'Gefährdet', color: 'text-amber-400', dotColor: 'bg-amber-400' },
  critical: { label: 'Kritisch', color: 'text-red-400', dotColor: 'bg-red-400' },
  completed: { label: 'Abgeschlossen', color: 'text-muted-foreground/50', dotColor: 'bg-muted-foreground/30' },
}

const HORIZON_COLOR: Record<HorizonType, string> = {
  exit: 'text-amber-400 border-amber-400/30 bg-amber-400/8',
  margin: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/8',
  delivery: 'text-sky-400 border-sky-400/30 bg-sky-400/8',
}

const HORIZON_LABEL: Record<HorizonType, string> = {
  exit: 'Exit',
  margin: 'Marge',
  delivery: 'Lieferung',
}

function formatEuro(amount: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' })
}

function formatPeriod(period: string): string {
  const [year, month] = period.split('-')
  return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('de-DE', {
    month: 'long',
    year: 'numeric',
  })
}

export default function PortfolioPage() {
  const activeProjects = projects.filter((p) => p.status !== 'completed')
  const completedProjects = projects.filter((p) => p.status === 'completed')
  const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0)
  const totalRevenue = projects.reduce((sum, p) => sum + p.revenueActual, 0)
  const avgMargin = Math.round(
    activeProjects.reduce((sum, p) => sum + p.marginPercent, 0) / activeProjects.length
  )

  const [bwaSnapshot, setBwaSnapshot] = useState<BwaSnapshot | null>(null)

  useEffect(() => {
    setBwaSnapshot(getActiveSnapshot())
  }, [])

  return (
    <div className="px-8 py-8 space-y-8">
      <div>
        <h1
          className="text-3xl font-semibold tracking-tight"
          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
        >
          Portfolio Radar
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Strategische Gesamtübersicht aller Projekte und Einheiten.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Aktive Projekte', value: activeProjects.length, sub: `${completedProjects.length} abgeschlossen` },
          {
            label: 'Gesamtbudget',
            value: formatEuro(totalBudget),
            sub: `${formatEuro(totalRevenue)} fakturiert`,
          },
          { label: 'Ø Marge aktiv', value: `${avgMargin}%`, sub: 'gewichtet' },
          {
            label: 'Kritische Projekte',
            value: projects.filter((p) => p.status === 'critical').length,
            sub: `${projects.filter((p) => p.status === 'at-risk').length} gefährdet`,
            alert: true,
          },
        ].map(({ label, value, sub, alert }) => (
          <Card key={label} className="bg-card border-border/40">
            <CardContent className="pt-4 pb-4">
              <p className="text-xs text-muted-foreground/60 uppercase tracking-widest leading-none">
                {label}
              </p>
              <p className="text-2xl font-semibold tabular-nums font-display mt-1.5 leading-none">{value}</p>
              <p className={cn('text-xs mt-1', alert ? 'text-amber-400' : 'text-muted-foreground/50')}>
                {sub}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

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

      {/* Project Grid */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground/60 uppercase tracking-wide">
          Aktive Projekte
        </h2>
        <div className="grid gap-3">
          {activeProjects.map((project) => {
            const statusConfig = STATUS_CONFIG[project.status]
            const budgetUsagePercent = Math.round((project.revenueActual / project.budget) * 100)

            return (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <Card className="bg-card border-border/40 hover:border-border/70 transition-colors cursor-pointer">
                  <CardContent className="px-5 py-4">
                    <div className="grid grid-cols-[1fr_auto] gap-6 items-start">
                      {/* Left: Info */}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={cn('h-2 w-2 rounded-full shrink-0', statusConfig.dotColor)}
                          />
                          <h3 className="text-sm font-semibold text-foreground">{project.name}</h3>
                          <span
                            className={cn(
                              'text-[10px] font-medium px-1.5 py-0.5 rounded border uppercase tracking-wide',
                              HORIZON_COLOR[project.horizon]
                            )}
                          >
                            {HORIZON_LABEL[project.horizon]}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground/60 mt-0.5">{project.client}</p>
                        <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed line-clamp-2">
                          {project.description}
                        </p>

                        <div className="flex items-center gap-4 mt-3 flex-wrap">
                          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground/50">
                            <Calendar className="h-3 w-3" />
                            {formatDate(project.startDate)} – {formatDate(project.endDate)}
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground/50">
                            <Users className="h-3 w-3" />
                            {project.teamSize} Personen
                          </div>
                          <span className={cn('text-[11px] font-medium', statusConfig.color)}>
                            {statusConfig.label}
                          </span>
                        </div>
                      </div>

                      {/* Right: Metrics */}
                      <div className="space-y-3 text-right shrink-0 min-w-[180px]">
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
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-[11px] text-muted-foreground/50">Budget</span>
                            <span className="text-xs font-medium tabular-nums">
                              {formatEuro(project.budget)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-[11px] text-muted-foreground/50">Fakturiert</span>
                            <span
                              className={cn('text-xs font-medium tabular-nums', {
                                'text-red-400': budgetUsagePercent > 95,
                                'text-amber-400': budgetUsagePercent > 80,
                              })}
                            >
                              {formatEuro(project.revenueActual)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-[11px] text-muted-foreground/50">Marge</span>
                            <span className="text-xs font-medium tabular-nums text-emerald-400/80">
                              {project.marginPercent}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>

      {completedProjects.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground/40 uppercase tracking-wide">
            Abgeschlossene Projekte
          </h2>
          <div className="grid gap-2">
            {completedProjects.map((project) => (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <Card className="bg-card/50 border-border/25 hover:border-border/50 transition-colors cursor-pointer opacity-60">
                  <CardContent className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/30" />
                      <span className="text-sm font-medium text-foreground">{project.name}</span>
                      <span className="text-xs text-muted-foreground/50">{project.client}</span>
                      <span className="ml-auto text-xs text-emerald-400/60 tabular-nums">
                        {project.marginPercent}% Marge
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
