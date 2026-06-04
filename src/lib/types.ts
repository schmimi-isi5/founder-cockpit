// ─── Shared ──────────────────────────────────────────────────────────────────

export type HorizonType = 'exit' | 'margin' | 'delivery'
export type StatusType = 'on-track' | 'at-risk' | 'critical' | 'completed'
export type TrendType = 'up' | 'down' | 'stable'
export type PriorityLevel = 'high' | 'medium' | 'low'
export type SignalSeverity = 'critical' | 'warning' | 'info' | 'positive'

// ─── Project / Task ───────────────────────────────────────────────────────────

export interface Project {
  id: string
  name: string
  client: string
  description: string
  status: StatusType
  horizon: HorizonType
  budget: number
  revenueActual: number
  revenuePlanned: number
  marginPercent: number
  startDate: Date
  endDate: Date
  progress: number
  teamSize: number
  exitRelevance: number    // 0–100
  marginImpact: number     // 0–100
  deliveryRisk: number     // 0–100, higher = more risky
  tags: string[]
}

export interface Task {
  id: string
  projectId: string
  title: string
  description: string
  horizon: HorizonType
  priority: PriorityLevel
  status: 'open' | 'in-progress' | 'done' | 'blocked'
  dueDate: Date
  estimatedHours: number
  exitScore: number    // 0–100
  marginScore: number  // 0–100
  urgencyScore: number // 0–100
  compositeScore: number
  reasoning: string
  blockedBy?: string
  owner: string
}

// ─── Decision Journal ─────────────────────────────────────────────────────────

export type DecisionStatus = 'pending' | 'decided' | 'implemented' | 'reviewed'

export interface Decision {
  id: string
  title: string
  summary: string
  context: string
  options: DecisionOption[]
  chosenOptionId: string | null
  rationale: string
  expectedOutcome: string
  actualOutcome?: string
  status: DecisionStatus
  horizon: HorizonType
  impact: PriorityLevel
  createdAt: Date
  decidedAt?: Date
  reviewDate?: Date
  tags: string[]
}

export interface DecisionOption {
  id: string
  label: string
  pros: string[]
  cons: string[]
}

// ─── Signals ─────────────────────────────────────────────────────────────────

export interface Signal {
  id: string
  title: string
  description: string
  severity: SignalSeverity
  horizon: HorizonType
  source: string
  projectId?: string
  isRead: boolean
  isActioned: boolean
  detectedAt: Date
  recommendation: string
  recommendationReason: string
}

// ─── Founder Independence Index ──────────────────────────────────────────────

export interface FounderIndexDimension {
  id: string
  label: string
  score: number    // 0–100
  trend: TrendType
  trendDelta: number
  description: string
  subItems: FounderIndexSubItem[]
}

export interface FounderIndexSubItem {
  label: string
  score: number
  status: 'good' | 'needs-attention' | 'critical'
  fromBwa?: boolean
}

export interface FounderIndexSnapshot {
  date: Date
  overallScore: number
  dimensions: FounderIndexDimension[]
}

// ─── BWA Snapshot ─────────────────────────────────────────────────────────────

export interface BwaSnapshot {
  id: string
  period: string                    // "2026-03" (YYYY-MM)
  uploadedAt: string                // ISO 8601
  filename: string

  umsatzMtd: number
  umsatzYtd: number
  umsatzVorjahrYtd: number
  ebitYtd: number
  ebitMarginPercent: number
  personalkostenYtd: number
  materialkostenYtd: number

  recurringRevenuePercent: number   // 0–100, manually entered
  topCustomerRevenuePercent: number // 0–100, manually entered
}

// ─── Enterprise Value Drivers ─────────────────────────────────────────────────

export interface ValueDriver {
  id: string
  category: 'revenue' | 'profitability' | 'scalability' | 'risk' | 'team' | 'market'
  label: string
  currentScore: number  // 0–100 (buyer attractiveness)
  weight: number        // relative importance in valuation
  trend: TrendType
  trendDelta: number
  description: string
  actions: string[]
  exitImpact: 'high' | 'medium' | 'low'
}

export interface EnterpriseValueSnapshot {
  estimatedMultiple: number
  revenueBase: number
  estimatedValue: number
  trend: TrendType
  trendDeltaPercent: number
  lastUpdated: Date
  drivers: ValueDriver[]
}

// ─── Daily Briefing ───────────────────────────────────────────────────────────

export interface BriefingItem {
  id: string
  type: 'task' | 'signal' | 'decision' | 'milestone'
  title: string
  description: string
  horizon: HorizonType
  priority: PriorityLevel
  dueToday: boolean
  projectName?: string
  actionLabel?: string
  actionHref?: string
}

export interface DailyBriefing {
  date: Date
  headline: string
  summary: string
  items: BriefingItem[]
  topPriority: BriefingItem
  focusHorizon: HorizonType
}

// ─── Chat / Ask-Your-Business ─────────────────────────────────────────────────

export type ChatRole = 'user' | 'assistant'

export interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  timestamp: Date
  sources?: string[]
  reasoning?: string
}

export interface ChatConversation {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: Date
}
