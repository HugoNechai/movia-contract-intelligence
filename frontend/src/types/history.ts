import type { AnalysisResponse } from './analysis'

export interface AnalysisRecord {
  id: string
  createdAt: string
  report: string
  result: AnalysisResponse
}

export interface AnalysisStatistics {
  totalAnalyses: number
  violations: number
  compliant: number
  uncertain: number
}
