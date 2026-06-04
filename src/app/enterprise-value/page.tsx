import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { enterpriseValueSnapshot } from '@/data/enterprise-value'
import { cn } from '@/lib/utils'
import type { TrendType } from '@/lib/types'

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

export default function EnterpriseValuePage() {
  const { estimatedMultiple, revenueBase, estimatedValue, trend, trendDeltaPercent, drivers } =
    enterpriseValueSnapshot

  const weightedScore = Math.round(
    drivers.reduce((sum, d) => sum + d.currentScore * d.weight, 0)
  )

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
            <p className="text-xs text-muted-foreground/50 mt-2">Annualisierter Umsatz (ARR)</p>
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
            Gewichteter Gesamt-Score: <span className="font-semibold text-foreground">{weightedScore}</span>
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
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">{driver.label}</h3>
                    <p className="text-xs text-muted-foreground/60 mt-0.5 leading-relaxed">
                      {driver.description}
                    </p>

                    {driver.actions.length > 0 && (
                      <div className="mt-3 space-y-1">
                        <p className="text-[11px] font-semibold text-muted-foreground/50 uppercase tracking-wide">
                          Hebel
                        </p>
                        {driver.actions.map((action, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground/70">
                            <span className="h-1 w-1 rounded-full bg-accent/60 mt-1.5 shrink-0" />
                            {action}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="text-right shrink-0 space-y-2">
                    <div>
                      <span className={cn('text-2xl font-bold tabular-nums', scoreColor)}>
                        {driver.currentScore}
                      </span>
                      <p className="text-[11px] text-muted-foreground/40">/ 100</p>
                    </div>
                    <TrendChip trend={driver.trend} delta={driver.trendDelta} />
                    <p className="text-[11px] text-muted-foreground/40">
                      Gewicht: {Math.round(driver.weight * 100)}%
                    </p>
                  </div>
                </div>

                <div className="mt-3 h-1 bg-muted/60 rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full', barColor)}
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
