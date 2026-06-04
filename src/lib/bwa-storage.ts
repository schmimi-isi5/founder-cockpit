import type { BwaSnapshot } from './types'

const STORAGE_KEY = 'bwa_snapshots'

export function loadSnapshots(): BwaSnapshot[] {
  if (typeof window === 'undefined') return []
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as BwaSnapshot[]
  } catch {
    return []
  }
}

export function saveSnapshot(snapshot: BwaSnapshot): void {
  if (typeof window === 'undefined') return
  const snapshots = loadSnapshots()
  const existingIndex = snapshots.findIndex(s => s.period === snapshot.period)
  if (existingIndex >= 0) {
    snapshots[existingIndex] = snapshot
  } else {
    snapshots.unshift(snapshot)
  }
  snapshots.sort((a, b) => b.period.localeCompare(a.period))
  localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshots))
}

export function getActiveSnapshot(): BwaSnapshot | null {
  const snapshots = loadSnapshots()
  return snapshots.length > 0 ? snapshots[0] : null
}

export function deleteSnapshot(id: string): void {
  if (typeof window === 'undefined') return
  const snapshots = loadSnapshots().filter(s => s.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshots))
}
