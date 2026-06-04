import type { Task, HorizonType } from '@/lib/types'

const HORIZON_WEIGHTS: Record<HorizonType, { exit: number; margin: number; urgency: number }> = {
  exit: { exit: 0.5, margin: 0.2, urgency: 0.3 },
  margin: { exit: 0.2, margin: 0.5, urgency: 0.3 },
  delivery: { exit: 0.15, margin: 0.2, urgency: 0.65 },
}

export function computeCompositeScore(
  task: Pick<Task, 'exitScore' | 'marginScore' | 'urgencyScore'>,
  activeHorizon: HorizonType = 'delivery'
): number {
  const w = HORIZON_WEIGHTS[activeHorizon]
  const raw = task.exitScore * w.exit + task.marginScore * w.margin + task.urgencyScore * w.urgency
  return Math.round(raw)
}

export function sortTasksByHorizon(tasks: Task[], horizon: HorizonType): Task[] {
  return [...tasks].sort((a, b) => {
    const scoreA = computeCompositeScore(a, horizon)
    const scoreB = computeCompositeScore(b, horizon)
    return scoreB - scoreA
  })
}

export function getDaysUntilDue(dueDate: Date): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(dueDate)
  due.setHours(0, 0, 0, 0)
  return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

export function formatDueDate(dueDate: Date): string {
  const days = getDaysUntilDue(dueDate)
  if (days < 0) return `${Math.abs(days)} Tage überfällig`
  if (days === 0) return 'Heute fällig'
  if (days === 1) return 'Morgen fällig'
  if (days <= 7) return `In ${days} Tagen`
  return dueDate.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })
}
