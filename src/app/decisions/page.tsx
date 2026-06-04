import Link from 'next/link'
import { ChevronRight, Clock, CheckCircle2, Circle, AlertCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { decisions } from '@/data/decisions'
import { cn } from '@/lib/utils'
import type { HorizonType, DecisionStatus, PriorityLevel, Decision } from '@/lib/types'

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

const STATUS_CONFIG: Record<
  DecisionStatus,
  { icon: typeof Circle; label: string; color: string }
> = {
  pending: { icon: Circle, label: 'Offen', color: 'text-amber-400' },
  decided: { icon: CheckCircle2, label: 'Entschieden', color: 'text-sky-400' },
  implemented: { icon: CheckCircle2, label: 'Umgesetzt', color: 'text-emerald-400' },
  reviewed: { icon: CheckCircle2, label: 'Überprüft', color: 'text-muted-foreground/50' },
}

const IMPACT_COLOR: Record<PriorityLevel, string> = {
  high: 'text-red-400',
  medium: 'text-amber-400',
  low: 'text-muted-foreground/40',
}

function DecisionCard({ decision }: { decision: Decision }) {
  const statusConfig = STATUS_CONFIG[decision.status]
  const StatusIcon = statusConfig.icon

  const reviewDaysLeft = decision.reviewDate
    ? Math.round((decision.reviewDate.getTime() - Date.now()) / 86400000)
    : null

  return (
    <Card
      className={cn(
        'border-border/40 bg-card transition-colors hover:border-border/70',
        decision.status === 'pending' && 'border-l-2 border-l-amber-400/50'
      )}
    >
      <CardContent className="px-5 py-4">
        <div className="flex items-start gap-3">
          <StatusIcon className={cn('h-4 w-4 shrink-0 mt-0.5', statusConfig.color)} />

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-semibold text-foreground leading-snug">{decision.title}</h3>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={cn(
                    'text-[10px] font-medium px-1.5 py-0.5 rounded border uppercase tracking-wide',
                    HORIZON_COLOR[decision.horizon]
                  )}
                >
                  {HORIZON_LABEL[decision.horizon]}
                </span>
              </div>
            </div>

            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{decision.summary}</p>

            {/* Options preview */}
            {decision.status === 'pending' && (
              <div className="mt-3 space-y-1">
                {decision.options.map((opt) => (
                  <div key={opt.id} className="flex items-center gap-2 text-xs text-muted-foreground/60">
                    <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                    {opt.label}
                  </div>
                ))}
              </div>
            )}

            {/* Chosen option */}
            {decision.chosenOptionId && decision.status !== 'pending' && (
              <div className="mt-3 flex items-center gap-2 text-xs text-emerald-400/80">
                <CheckCircle2 className="h-3 w-3" />
                <span>
                  {decision.options.find((o) => o.id === decision.chosenOptionId)?.label}
                </span>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center gap-3 mt-3 flex-wrap">
              <span className={cn('text-[11px] font-medium', statusConfig.color)}>
                {statusConfig.label}
              </span>
              <span className="text-[11px] text-muted-foreground/30">·</span>
              <span className={cn('text-[11px]', IMPACT_COLOR[decision.impact])}>
                {decision.impact === 'high'
                  ? 'Hoher Impact'
                  : decision.impact === 'medium'
                    ? 'Mittlerer Impact'
                    : 'Geringer Impact'}
              </span>
              {reviewDaysLeft !== null && (
                <>
                  <span className="text-[11px] text-muted-foreground/30">·</span>
                  <span
                    className={cn(
                      'flex items-center gap-1 text-[11px]',
                      reviewDaysLeft <= 7 ? 'text-amber-400' : 'text-muted-foreground/50'
                    )}
                  >
                    <Clock className="h-2.5 w-2.5" />
                    Review in {reviewDaysLeft} Tagen
                  </span>
                </>
              )}
              {decision.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] text-muted-foreground/40 border border-border/30 px-1.5 py-0.5 rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function DecisionsPage() {
  const pending = decisions.filter((d) => d.status === 'pending')
  const decided = decisions.filter((d) => d.status === 'decided' || d.status === 'implemented')
  const reviewed = decisions.filter((d) => d.status === 'reviewed')

  return (
    <div className="px-8 py-8 space-y-8">
      <div>
        <h1
          className="text-3xl font-semibold tracking-tight"
          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
        >
          Decision Journal
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Nachvollziehbare Dokumentation strategischer Entscheidungen mit Begründung und Ergebnisüberprüfung.
        </p>
      </div>

      {/* Pending decisions */}
      {pending.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">
              Offene Entscheidungen
            </h2>
            <span className="text-xs text-amber-400 bg-amber-400/10 border border-amber-400/20 px-2 py-0.5 rounded-full">
              {pending.length}
            </span>
          </div>
          <div className="space-y-3">
            {pending.map((d) => (
              <DecisionCard key={d.id} decision={d} />
            ))}
          </div>
        </section>
      )}

      {/* Decided / Implemented */}
      {decided.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="h-4 w-4 text-sky-400" />
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">
              Entschieden & Umgesetzt
            </h2>
          </div>
          <div className="space-y-3">
            {decided.map((d) => (
              <DecisionCard key={d.id} decision={d} />
            ))}
          </div>
        </section>
      )}

      {reviewed.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground/50 uppercase tracking-wide mb-4">
            Abgeschlossen
          </h2>
          <div className="space-y-3">
            {reviewed.map((d) => (
              <DecisionCard key={d.id} decision={d} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
