import type { BwaSnapshot } from './types'

export function getMonthsElapsed(period: string): number {
  const month = parseInt(period.split('-')[1], 10)
  return isNaN(month) || month < 1 ? 1 : month
}

export function calcYoYGrowth(snapshot: BwaSnapshot): number {
  if (snapshot.umsatzVorjahrYtd === 0) return 0
  return ((snapshot.umsatzYtd - snapshot.umsatzVorjahrYtd) / snapshot.umsatzVorjahrYtd) * 100
}

export function calcRevenueScore(snapshot: BwaSnapshot): number {
  const growth = calcYoYGrowth(snapshot)
  if (growth >= 20) return 85
  if (growth >= 10) return 70
  if (growth >= 5) return 55
  if (growth >= 0) return 42
  return 25
}

export function calcProfitabilityScore(snapshot: BwaSnapshot): number {
  const margin = snapshot.ebitMarginPercent
  if (margin >= 20) return 90
  if (margin >= 15) return 75
  if (margin >= 10) return 60
  if (margin >= 5) return 45
  return 25
}

export function calcRevenueBase(snapshot: BwaSnapshot, monthsElapsed: number): number {
  return (snapshot.umsatzYtd / monthsElapsed) * 12
}

export function calcTopCustomerScore(topCustomerRevenuePercent: number): number {
  if (topCustomerRevenuePercent < 30) return 80
  if (topCustomerRevenuePercent <= 40) return 55
  return 30
}

export function calcRecurringScore(recurringRevenuePercent: number): number {
  if (recurringRevenuePercent === 0) return 10
  if (recurringRevenuePercent < 10) return 25
  if (recurringRevenuePercent < 25) return 45
  if (recurringRevenuePercent < 50) return 65
  return 90
}

export function calcRevenuePerHeadScore(
  snapshot: BwaSnapshot,
  teamSize: number,
  monthsElapsed: number
): number {
  const annualRevPerHead = ((snapshot.umsatzYtd / monthsElapsed) * 12) / Math.max(teamSize, 1)
  if (annualRevPerHead < 80000) return 30
  if (annualRevPerHead < 120000) return 50
  if (annualRevPerHead < 180000) return 70
  if (annualRevPerHead < 250000) return 85
  return 95
}
