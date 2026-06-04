'use client'

import { useState } from 'react'
import { AlertTriangle, TrendingUp, Info, CheckCircle2, Filter } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { signals } from '@/data/signals'
import { cn } from '@/lib/utils'
import type { SignalSeverity, HorizonType, Signal } from '@/lib/types'

const SEVERITY_CONFIG: Record<
  SignalSeverity,
  { icon: typeof AlertTriangle; label: string; colorClass: string; bgClass: string }
> = {
  critical: {
    icon: AlertTriangle,
    label: 'Kritisch',
    colorClass: 'text-red-400',
    bgClass: 'bg-red-400/8 border-red-400/20',
  },
  warning: {
    icon: AlertTriangle,
    label: 'Warnung',
    colorClass: 'text-amber-400',
    bgClass: 'bg-amber-400/8 border-amber-400/20',
  },
  info: {
    icon: Info,
    label: 'Info',
    colorClass: 'text-sky-400',
    bgClass: 'bg-sky-400/8 border-sky-400/20',
  },
  positive: {
    icon: TrendingUp,
    label: 'Chance',
    colorClass: 'text-emerald-400',
    bgClass: 'bg-emerald-400/8 border-emerald-400/20',
  },
}

const HORIZON_LABEL: Record<HorizonType, string> = {
  exit: 'Exit',
  margin: 'Marge',
  delivery: 'Lieferung',
}

const SEVERITY_ORDER: SignalSeverity[] = ['critical', 'warning', 'positive', 'info']

type FilterType = 'all' | SignalSeverity | HorizonType

function SignalCard({ signal }: { signal: Signal }) {
  const [expanded, setExpanded] = useState(false)
  const config = SEVERITY_CONFIG[signal.severity]
  const Icon = config.icon

  const timeAgo = () => {
    const diff = Date.now() - signal.detectedAt.getTime()
    const hours = Math.floor(diff / 3600000)
    if (hours < 1) return 'Gerade eben'
    if (hours < 24) return `Vor ${hours} Std.`
    const days = Math.floor(hours / 24)
    return `Vor ${days} Tag${days > 1 ? 'en' : ''}`
  }

  return (
    <Card
      className={cn(
        'border transition-all cursor-pointer',
        config.bgClass,
        signal.isActioned && 'opacity-50'
      )}
      onClick={() => setExpanded(!expanded)}
    >
      <CardContent className="px-5 py-4">
        <div className="flex items-start gap-3">
          <Icon className={cn('h-4 w-4 shrink-0 mt-0.5', config.colorClass)} />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-semibold text-foreground leading-snug">
                  {signal.title}
                </h3>
                {!signal.isRead && (
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] text-muted-foreground/50">{timeAgo()}</span>
                <span
                  className={cn(
                    'text-[10px] font-medium px-1.5 py-0.5 rounded border uppercase tracking-wide',
                    config.colorClass,
                    'border-current/30'
                  )}
                >
                  {config.label}
                </span>
              </div>
            </div>

            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              {signal.description}
            </p>

            <div className="flex items-center gap-3 mt-2">
              <span className="text-[11px] text-muted-foreground/50">{signal.source}</span>
              <span className="text-[11px] text-muted-foreground/40">·</span>
              <span className="text-[11px] text-muted-foreground/50">
                {HORIZON_LABEL[signal.horizon]}
              </span>
              {signal.isActioned && (
                <>
                  <span className="text-[11px] text-muted-foreground/40">·</span>
                  <span className="flex items-center gap-1 text-[11px] text-emerald-400/70">
                    <CheckCircle2 className="h-3 w-3" />
                    Adressiert
                  </span>
                </>
              )}
            </div>

            {expanded && (
              <div className="mt-4 pt-4 border-t border-white/8 space-y-3">
                <div>
                  <p className="text-[11px] font-semibold text-muted-foreground/60 uppercase tracking-wide mb-1.5">
                    Empfehlung
                  </p>
                  <p className="text-sm text-foreground font-medium">{signal.recommendation}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-muted-foreground/60 uppercase tracking-wide mb-1.5">
                    Warum diese Empfehlung
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {signal.recommendationReason}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function SignalsPage() {
  const [filter, setFilter] = useState<FilterType>('all')

  const sortedSignals = [...signals].sort((a, b) => {
    const orderA = SEVERITY_ORDER.indexOf(a.severity)
    const orderB = SEVERITY_ORDER.indexOf(b.severity)
    if (orderA !== orderB) return orderA - orderB
    return b.detectedAt.getTime() - a.detectedAt.getTime()
  })

  const filtered = sortedSignals.filter((s) => {
    if (filter === 'all') return true
    if (['critical', 'warning', 'info', 'positive'].includes(filter))
      return s.severity === filter
    return s.horizon === filter
  })

  const counts = {
    critical: signals.filter((s) => s.severity === 'critical').length,
    warning: signals.filter((s) => s.severity === 'warning').length,
    positive: signals.filter((s) => s.severity === 'positive').length,
    unread: signals.filter((s) => !s.isRead).length,
  }

  return (
    <div className="px-8 py-8 space-y-8">
      <div>
        <h1
          className="text-3xl font-semibold tracking-tight"
          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
        >
          Signal Monitor
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {counts.unread} ungelesene Signale · {counts.critical} kritisch · {counts.warning} Warnungen
          · {counts.positive} Chancen
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="h-3.5 w-3.5 text-muted-foreground/40" />
        {(
          [
            { value: 'all', label: 'Alle' },
            { value: 'critical', label: 'Kritisch' },
            { value: 'warning', label: 'Warnung' },
            { value: 'positive', label: 'Chancen' },
            { value: 'exit', label: 'Exit' },
            { value: 'margin', label: 'Marge' },
            { value: 'delivery', label: 'Lieferung' },
          ] as { value: FilterType; label: string }[]
        ).map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={cn(
              'text-xs px-3 py-1.5 rounded-md border transition-colors',
              filter === value
                ? 'border-accent/40 bg-accent/10 text-accent'
                : 'border-border/40 text-muted-foreground/60 hover:text-muted-foreground hover:border-border/70'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Signals */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground/50 py-8 text-center">Keine Signale gefunden.</p>
        ) : (
          filtered.map((signal) => <SignalCard key={signal.id} signal={signal} />)
        )}
      </div>
    </div>
  )
}
