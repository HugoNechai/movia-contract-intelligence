export type FindingStatus =
  | 'compliant'
  | 'potential_violation'
  | 'insufficient_evidence'

export interface Finding {
  requirement: string
  observation: string
  status: FindingStatus
  explanation: string
  source: string
  page: number
  evidence_quote: string
  recommendation: string
}

export interface Evidence {
  source: string
  page: number
  text: string
  score: number
}

export interface Assessment {
  summary: string
  findings: Finding[]
}

export interface AnalysisResponse {
  status: 'success' | 'no_evidence' | 'degraded'
  model: string | null
  assessment: Assessment | null
  human_review_required: boolean
  message?: string
  evidence?: Evidence[]
}
