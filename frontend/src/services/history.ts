import type { AnalysisResponse } from '../types/analysis'

import type {
  AnalysisRecord,
  AnalysisStatistics,
} from '../types/history'

// Configure local history storage
const STORAGE_KEY = 'movia-analysis-history-v1'
const MAX_RECORDS = 100

// Validate the basic structure of stored records
function isAnalysisRecord(value: unknown): value is AnalysisRecord {
  if (!value || typeof value !== 'object') return false

  const record = value as Partial<AnalysisRecord>

  return (
    typeof record.id === 'string' &&
    typeof record.createdAt === 'string' &&
    Number.isFinite(Date.parse(record.createdAt)) &&
    typeof record.report === 'string' &&
    record.result?.status === 'success' &&
    Array.isArray(record.result.assessment?.findings)
  )
}

// Retrieve saved analyses
export function getHistory(): AnalysisRecord[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (!stored) return []

    const parsed: unknown = JSON.parse(stored)

    if (!Array.isArray(parsed)) return []

    return parsed
      .filter(isAnalysisRecord)
      .sort(
        (a, b) =>
          Date.parse(b.createdAt) - Date.parse(a.createdAt),
      )
  } catch {
    return []
  }
}

// Persist history records
function writeHistory(records: AnalysisRecord[]): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(records),
  )
}

// Save a completed analysis
export function saveAnalysis(
  report: string,
  result: AnalysisResponse,
): AnalysisRecord {
  if (result.status !== 'success' || !result.assessment) {
    throw new Error('Only completed analyses can be saved.')
  }

  const record: AnalysisRecord = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    report,
    result,
  }

  const records = [
    record,
    ...getHistory(),
  ].slice(0, MAX_RECORDS)

  writeHistory(records)

  return record
}

// Find an individual analysis
export function getAnalysis(
  id: string,
): AnalysisRecord | undefined {
  return getHistory().find((record) => record.id === id)
}

// Delete an individual analysis
export function deleteAnalysis(id: string): void {
  const records = getHistory().filter(
    (record) => record.id !== id,
  )

  writeHistory(records)
}

// Remove all saved analyses
export function clearHistory(): void {
  localStorage.removeItem(STORAGE_KEY)
}

// Calculate statistics from saved findings
export function getStatistics(): AnalysisStatistics {
  const records = getHistory()

  const statistics: AnalysisStatistics = {
    totalAnalyses: records.length,
    violations: 0,
    compliant: 0,
    uncertain: 0,
  }

  for (const record of records) {
    const findings = record.result.assessment?.findings ?? []

    for (const finding of findings) {
      switch (finding.status) {
        case 'potential_violation':
          statistics.violations++
          break

        case 'compliant':
          statistics.compliant++
          break

        case 'insufficient_evidence':
          statistics.uncertain++
          break
      }
    }
  }

  return statistics
}
