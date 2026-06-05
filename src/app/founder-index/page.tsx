'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { founderIndexSnapshot } from '@/data/founder-index'
import { projects } from '@/data/projects'
import { cn } from '@/lib/utils'
import { getActiveSnapshot } from '@/lib/bwa-storage'
import {
  calcTopCustomerScore,
  calcRecurringScore,
  calcRevenuePerHeadScore,
  getMonthsElapsed,
} from '@/lib/bwa-scoring'
import type { TrendType, BwaSnapshot, FounderIndexSubItem } from '@/lib/types'

function TrendIcon({ trend, delta }: { trend: TrendType; delta: number }) {
  if (trend === 'up')
    return (
      <span className="flex items-center gap-0.5 text-emerald-400 text-xs">
        <TrendingUp className="h-3 w-3" />+{delta}
      </span>
    )
  if (trend === 'down')
    return (
      <span className="flex items-center gap-0.5 text-red-400 text-xs">
        <TrendingDown className="h-3 w-3" />
        {delta}
      </span>
    )
  return (
    <span className="flex items-center gap-0.5 text-muted-foreground/40 text-xs">
      <Minus className="h-3 w-3" />
      Stabil
    </span>
  )
}

function ScoreGauge({ score }: { score: number }) {
  const color =
    score >= 75 ? 'text-emerald-400' : score >= 50 ? 'text-amber-400' : 'text-red-400'
  const ringColor =
    score >= 75 ? 'stroke-emerald-400' : score >= 50 ? 'stroke-amber-400' : 'stroke-red-400'
  const circumference = 2 * Math.PI * 36
  const strokeDashoffset = circumference - (score / 100) * circumference

  return (
    <div className="relative flex items-center justify-center w-28 h-28">
      <svg className="w-28 h-28 -rotate-90" viewBox="0 0 88 88">
        <circle
          cx="44"
          cy="44"
          r="36"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          className="text-muted/40"
        />
        <circle
          cx="44"
          cy="44"
          r="36"
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className={ringColor}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className={cn('text-2xl font-bold tabular-nums font-display', color)}>{score}</span>
        <span className="text-[10px] text-muted-foreground/50">/ 100</span>
      </div>
    </div>
  )
}

function DimensionBar({ score }: { score: number }) {
  const color = score >= 75 ? 'bg-emerald-400' : score >= 50 ? 'bg-amber-400' : 'bg-red-400'
  return (
    <div className="h-1.5 bg-muted/60 rounded-full overflow-hidden">
      <div className={cn('h-full rounded-full', color)} style={{ width: `${score}%` }} />
    </div>
  )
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

function buildBwaRevenueSubItems(snapshot: BwaSnapshot): FounderIndexSubItem[] {
  const monthsElapsed = getMonthsElapsed(snapshot.period)
  const teamSize = Math.max(...projects.map((p) => p.teamSize))
  const originalDimRevenue = founderIndexSnapshot.dimensions.find((d) => d.id === 'dim-revenue')!

  return [
    {
      label: 'Größter Kunde < 30% Umsatz',
      score: calcTopCustomerScore(snapshot.topCustomerRevenuePercent),
      status:
        snapshot.topCustomerRevenuePercent < 30
          ? 'good'
          : snapshot.topCustomerRevenuePercent < 40
            ? 'needs-attention'
            : 'critical',
      fromBwa: true,
    },
    {
      label: 'Recurring Revenue Anteil',
      score: calcRecurringScore(snapshot.recurringRevenuePercent),
      status:
        snapshot.recurringRevenuePercent >= 25
          ? 'good'
          : snapshot.recurringRevenuePercent >= 10
            ? 'needs-attention'
            : 'critical',
      fromBwa: true,
    },
    { ...originalDimRevenue.subItems[2] },
    {
      label: 'Umsatz pro Mitarbeiter',
      score: calcRevenuePerHeadScore(snapshot, teamSize, monthsElapsed),
      status: 'good' as const,
      fromBwa: true,
    },
  ]
}

export default function FounderIndexPage() {
  const [snapshot, setSnapshot] = useState<BwaSnapshot | null>(null)

  useEffect(() => {
    setSnapshot(getActiveSnapshot())
  }, [])

  const { overallScore } = founderIndexSnapshot

  const dimensions = founderIndexSnapshot.dimensions.map((dim) => {
    if (dim.id !== 'dim-revenue' || !snapshot) return dim
    const bwaSubItems = buildBwaRevenueSubItems(snapshot)
    const bwaScore = Math.round(bwaSubItems.reduce((sum, s) => sum + s.score, 0) / bwaSubItems.length)
    return { ...dim, score: bwaScore, subItems: bwaSubItems }
  })

  return (
    <div className="px-8 py-8 space-y-8">
      <div>
        <h1
          className="text-3xl font-semibold tracking-tight"
          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
        >
          Founder Independence Index
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Wie exit-ready ist Ihr Unternehmen? Messung der operativen Unabhängigkeit vom Gründer.
        </p>
      </div>

      {snapshot ? (
        <div className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-amber-400/6 border border-amber-400/20 text-sm">
          <span className="text-muted-foreground/80">
            Umsatzdimension basierend auf{' '}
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
            Umsatzdimension basiert auf Schätzwerten — keine BWA hinterlegt
          </span>
          <Link href="/finanzdaten/neu" className="text-amber-500 font-medium text-xs">
            BWA hochladen →
          </Link>
        </div>
      )}

      {/* Overall Score */}
      <Card className="bg-card border-border/40">
        <CardContent className="px-6 py-6">
          <div className="flex items-center gap-10">
            <ScoreGauge score={overallScore} />
            <div className="flex-1">
              <p className="text-sm font-semibold text-muted-foreground/60 uppercase tracking-wide mb-1">
                Gesamt-Score
              </p>
              <p className="text-lg font-medium text-foreground">
                {overallScore >= 75
                  ? 'Gut aufgestellt — Exit-Readiness im grünen Bereich'
                  : overallScore >= 50
                    ? 'Entwicklungspotenzial — Einige Bereiche brauchen Aufmerksamkeit'
                    : 'Handlungsbedarf — Kritische Abhängigkeiten gefährden Exit-Potenzial'}
              </p>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                Basierend auf 6 Dimensionen: Umsatzunabhängigkeit, Prozessreife, Teamstabilität,
                Systemabhängigkeit, Kundenloyalität und rechtliche Sauberkeit.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dimensions */}
      <div className="grid grid-cols-2 gap-4">
        {dimensions.map((dim) => {
          const scoreColor =
            dim.score >= 75
              ? 'text-emerald-400'
              : dim.score >= 50
                ? 'text-amber-400'
                : 'text-red-400'

          return (
            <Card key={dim.id} className="bg-card border-border/40">
              <CardContent className="px-5 py-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">{dim.label}</h3>
                    <p className="text-xs text-muted-foreground/60 mt-0.5 leading-relaxed">
                      {dim.description}
                    </p>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <span className={cn('text-xl font-bold tabular-nums font-display', scoreColor)}>
                      {dim.score}
                    </span>
                    <div className="mt-0.5">
                      <TrendIcon trend={dim.trend} delta={dim.trendDelta} />
                    </div>
                  </div>
                </div>

                <DimensionBar score={dim.score} />

                <div className="mt-4 space-y-2">
                  {dim.subItems.map((item) => (
                    <div key={item.label} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={cn('h-1.5 w-1.5 rounded-full shrink-0', {
                            'bg-emerald-400': item.status === 'good',
                            'bg-amber-400': item.status === 'needs-attention',
                            'bg-red-400': item.status === 'critical',
                          })}
                        />
                        <span className="text-xs text-muted-foreground/70 truncate">
                          {item.label}
                        </span>
                        {item.fromBwa && (
                          <span className="text-[10px] text-amber-500 border border-amber-400/30 px-1 py-0.5 rounded shrink-0">
                            BWA
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-muted-foreground/50 tabular-nums shrink-0">
                        {item.score}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
