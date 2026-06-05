'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { enterpriseValueSnapshot } from '@/data/enterprise-value'
import { cn } from '@/lib/utils'
import { getActiveSnapshot } from '@/lib/bwa-storage'
import {
  calcRevenueScore,
  calcProfitabilityScore,
  calcRevenueBase,
  getMonthsElapsed,
} from '@/lib/bwa-scoring'
import type { TrendType, BwaSnapshot } from '@/lib/types'

const CATEGORY_LABEL: Record<string, string> = {
  revenue: 'Umsatz',
  profitability: 'Profitabilität',
  scalability: 'Skalierbarkeit',
  risk: 'Risiko',
  team: 'Team',
  market: 'Markt',
}

function TrendChip({ trend, delta }: { trend: TrendType; delta: number }) {
  if (trend === 'up')
    return (
      <span className="inline-flex items-center gap-0.5 text-emerald-400 text-xs font-medium">
        <TrendingUp className="h-3 w-3" />+{delta}
      </span>
    )
  if (trend === 'down')
    return (
      <span className="inline-flex items-center gap-0.5 text-red-400 text-xs font-medium">
        <TrendingDown className="h-3 w-3" />
        {delta}
      </span>
    )
  return (
    <span className="inline-flex items-center gap-0.5 text-muted-foreground/40 text-xs">
      <Minus className="h-3 w-3" />
    </span>
  )
}

function formatEuro(amount: number): string {
  if (amount >= 1000000) {
    return `${(amount / 1000000).toFixed(2).replace('.', ',')} Mio. €`
  }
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

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export default function EnterpriseValuePage() {
  const [snapshot, setSnapshot] = useState<BwaSnapshot | null>(null)

  useEffect(() => {
    setSnapshot(getActiveSnapshot())
  }, [])

  const monthsElapsed = snapshot ? getMonthsElapsed(snapshot.period) : 1

  const drivers = enterpriseValueSnapshot.drivers.map((driver) => {
    if (!snapshot) return driver
    if (driver.category === 'revenue') return { ...driver, currentScore: calcRevenueScore(snapshot) }
    if (driver.category === 'profitability')
      return { ...driver, currentScore: calcProfitabilityScore(snapshot) }
    return driver
  })

  const revenueBase = snapshot
    ? calcRevenueBase(snapshot, monthsElapsed)
    : enterpriseValueSnapshot.revenueBase

  const { estimatedMultiple, trend, trendDeltaPercent } = enterpriseValueSnapshot
  const estimatedValue = snapshot
    ? revenueBase * estimatedMultiple
    : enterpriseValueSnapshot.estimatedValue

  const weightedScore = Math.round(drivers.reduce((sum, d) => sum + d.currentScore * d.weight, 0))

  const isBwaDriver = (category: string) =>
    category === 'revenue' || category === 'profitability'

  return (
    <div className="px-8 py-8 space-y-8">
      <div>
        <h1
          className="text-3xl font-semibold tracking-tight"
          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
        >
          Enterprise Value Drivers
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Werttreiber-Analyse: Was beeinflusst den Verkaufspreis Ihres Unternehmens?
        </p>
      </div>

      {snapshot ? (
        <div className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-amber-400/6 border border-amber-400/20 text-sm">
          <span className="text-muted-foreground/80">
            Basierend auf{' '}
            <strong className="text-foreground">BWA {formatPeriod(snapshot.period)}</strong> ·
            Hochgeladen {formatDate(snapshot.uploadedAt)}
          </span>
          <Link href="/finanzdaten" className="text-amber-500 font-medium text-xs">
            Aktualisieren →
          </Link>
        </div>
      ) : (
        <div className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-muted/30 border border-border/30 text-sm">
          <span className="text-muted-foreground/70">
            Scores basieren auf Schätzwerten — keine BWA hinterlegt
          </span>
          <Link href="/finanzdaten/neu" className="text-amber-500 font-medium text-xs">
            BWA hochladen →
          </Link>
        </div>
      )}

      {/* Value Overview */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-card border-border/40 col-span-1">
          <CardContent className="px-6 py-5">
            <p className="text-[11px] text-muted-foreground/60 uppercase tracking-widest mb-1">
              Geschätzter Wert
            </p>
            <p
              className="text-3xl font-bold tabular-nums"
              style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
            >
              {formatEuro(estimatedValue)}
            </p>
            <div className="flex items-center gap-1.5 mt-2">
              <TrendChip trend={trend} delta={trendDeltaPercent} />
              <span className="text-xs text-muted-foreground/50">vs. Vorquartal</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border/40">
          <CardContent className="px-6 py-5">
            <p className="text-[11px] text-muted-foreground/60 uppercase tracking-widest mb-1">
              Umsatz-Basis
            </p>
            <p className="text-2xl font-bold tabular-nums font-display">{formatEuro(revenueBase)}</p>
            <p className="text-xs text-muted-foreground/50 mt-2">
              {snapshot ? 'Aus BWA berechnet (ann.)' : 'Annualisierter Umsatz (ARR)'}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border/40">
          <CardContent className="px-6 py-5">
            <p className="text-[11px] text-muted-foreground/60 uppercase tracking-widest mb-1">
              Bewertungs-Multiple
            </p>
            <p className="text-2xl font-bold tabular-nums font-display">{estimatedMultiple}x</p>
            <p className="text-xs text-muted-foreground/50 mt-2">
              Ziel: 5,5–6,5x durch Produktisierung
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Drivers */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-muted-foreground/60 uppercase tracking-wide">
            Werttreiber
          </h2>
          <span className="text-xs text-muted-foreground/50">
            Gewichteter Gesamt-Score:{' '}
            <span className="font-semibold text-foreground">{weightedScore}</span>
          </span>
        </div>

        {drivers.map((driver) => {
          const scoreColor =
            driver.currentScore >= 70
              ? 'text-emerald-400'
              : driver.currentScore >= 45
                ? 'text-amber-400'
                : 'text-red-400'
          const barColor =
            driver.currentScore >= 70
              ? 'bg-emerald-400'
              : driver.currentScore >= 45
                ? 'bg-amber-400'
                : 'bg-red-400'
          const hasBwa = isBwaDriver(driver.category) && snapshot !== null

          return (
            <Card key={driver.id} className="bg-card border-border/40">
              <CardContent className="px-5 py-4">
                <div className="grid grid-cols-[1fr_auto] gap-4 items-start">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] text-muted-foreground/40 uppercase tracking-wider">
                        {CATEGORY_LABEL[driver.category]}
                      </span>
                      <span
                        className={cn(
                          'text-[10px] px-1.5 py-0.5 rounded border',
                          driver.exitImpact === 'high'
                            ? 'text-amber-400 border-amber-400/25 bg-amber-400/8'
                            : 'text-muted-foreground/40 border-border/30'
                        )}
                      >
                        {driver.exitImpact === 'high' ? 'Hoher Exit-Impact' : 'Mittlerer Exit-Impact'}
                      </span>
                      {isBwaDriver(driver.category) &&
                        (hasBwa ? (
                          <span className="text-[10px] text-amber-500 border border-amber-400/30 px-1 py-0.5 rounded">
                            BWA
                          </span>
                        ) : (
                          <span className="text-[10px] text-muted-foreground/40 border border-border/30 px-1 py-0.5 rounded">
                            Schätzwert
                          </span>
                        ))}
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">{driver.label}</h3>
                    <p className="text-xs text-muted-foreground/60 mt-0.5 leading-relaxed">
                      {driver.description}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={cn('text-2xl font-bold tabular-nums', scoreColor)}>
                      {driver.currentScore}
                    </span>
                    <div className="mt-0.5">
                      <TrendChip trend={driver.trend} delta={driver.trendDelta} />
                    </div>
                  </div>
                </div>
                <div className="mt-3 h-1 bg-muted/50 rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all', barColor)}
                    style={{ width: `${driver.currentScore}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
