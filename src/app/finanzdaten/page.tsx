'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { BarChart2, Plus } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { loadSnapshots } from '@/lib/bwa-storage'
import { calcYoYGrowth } from '@/lib/bwa-scoring'
import type { BwaSnapshot } from '@/lib/types'

function formatPeriod(period: string): string {
  const [year, month] = period.split('-')
  return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('de-DE', {
    month: 'long',
    year: 'numeric',
  })
}

function formatEuro(amount: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export default function FinanzdatenPage() {
  const [snapshots, setSnapshots] = useState<BwaSnapshot[]>([])

  useEffect(() => {
    setSnapshots(loadSnapshots())
  }, [])

  const header = (
    <div>
      <h1
        className="text-3xl font-semibold tracking-tight"
        style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
      >
        Finanzdaten
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        BWA-Uploads · Grundlage für Enterprise Value und Founder Index
      </p>
    </div>
  )

  if (snapshots.length === 0) {
    return (
      <div className="px-8 py-8 space-y-8">
        {header}
        <Card className="bg-card border-border/40">
          <CardContent className="px-8 py-16 flex flex-col items-center text-center gap-4">
            <BarChart2 className="h-10 w-10 text-muted-foreground/25" />
            <div>
              <h2 className="text-base font-semibold text-foreground">Noch keine BWA hochgeladen</h2>
              <p className="text-sm text-muted-foreground/70 mt-1.5 max-w-sm leading-relaxed">
                Eine Betriebswirtschaftliche Auswertung (BWA) ist der monatliche Bericht Ihres
                Steuerberaters aus DATEV, Lexware oder Agenda — er zeigt Umsatz, Kosten und Ergebnis
                Ihres Unternehmens.
              </p>
            </div>
            <Link
              href="/finanzdaten/neu"
              className="bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
            >
              + BWA hochladen
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="px-8 py-8 space-y-8">
      {header}

      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
          {snapshots.length} {snapshots.length === 1 ? 'Periode hochgeladen' : 'Perioden hochgeladen'}
        </span>
        <Link
          href="/finanzdaten/neu"
          className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="h-4 w-4" />
          BWA hochladen
        </Link>
      </div>

      <Card className="bg-card border-border/40 overflow-hidden">
        <div className="grid grid-cols-[1.5fr_1fr_1fr_1fr] px-5 py-2.5 border-b border-border/40 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/50">
          <span>Periode</span>
          <span>Umsatz MTD</span>
          <span>EBIT-Marge</span>
          <span>YoY-Wachstum</span>
        </div>
        {snapshots.map((snapshot, index) => {
          const yoy = calcYoYGrowth(snapshot)
          const isActive = index === 0
          return (
            <div
              key={snapshot.id}
              className={`grid grid-cols-[1.5fr_1fr_1fr_1fr] items-center px-5 py-4 border-b border-border/20 last:border-0 transition-opacity ${
                isActive ? '' : 'opacity-60'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{formatPeriod(snapshot.period)}</span>
                  {isActive && (
                    <span className="text-[10px] bg-amber-400/12 text-amber-500 border border-amber-400/30 px-1.5 py-0.5 rounded font-medium">
                      aktiv
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-muted-foreground/50">
                  hochgeladen {formatDate(snapshot.uploadedAt)}
                </span>
              </div>
              <span className="text-sm font-semibold">{formatEuro(snapshot.umsatzMtd)}</span>
              <span
                className={`text-sm font-semibold ${
                  snapshot.ebitMarginPercent >= 15
                    ? 'text-emerald-400'
                    : snapshot.ebitMarginPercent >= 8
                      ? 'text-amber-400'
                      : 'text-red-400'
                }`}
              >
                {snapshot.ebitMarginPercent.toFixed(1).replace('.', ',')} %
              </span>
              <span
                className={`text-sm ${
                  yoy > 0
                    ? 'text-emerald-400'
                    : yoy < 0
                      ? 'text-red-400'
                      : 'text-muted-foreground/60'
                }`}
              >
                {yoy > 0 ? '↑ +' : yoy < 0 ? '↓ ' : '→ '}
                {Math.abs(yoy).toFixed(0)} %
              </span>
            </div>
          )
        })}
      </Card>

      <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-amber-400/6 border border-amber-400/20 text-sm">
        <span className="text-amber-500 text-base">▲</span>
        <span className="text-muted-foreground/80">
          Enterprise Value und Founder Index basieren auf{' '}
          <strong className="text-foreground">{formatPeriod(snapshots[0].period)}</strong>
        </span>
      </div>
    </div>
  )
}
