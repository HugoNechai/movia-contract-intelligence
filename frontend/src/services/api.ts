import type { AnalysisResponse } from '../types/analysis'
import type { AssistantResponse } from '../types/assistant'

// Configure the API URL for local and cloud environments
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || '/api'
).replace(/\/+$/, '')

// Define the backend health response
export interface HealthResponse {
  status: string
  provider: string
  primary_model: string
  fallback_model: string
}

export interface HealthCheckResult {
  data: HealthResponse
  responseTime: number
  checkedAt: string
}

// Shared API request handler
async function post<T>(
  endpoint: string,
  body: object,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(120_000),
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  return response.json()
}

// Analyze an operator report
export function analyzeReport(
  report: string,
): Promise<AnalysisResponse> {
  return post<AnalysisResponse>('analyze', { report })
}

// Ask a question about the contract
export function askContract(
  question: string,
): Promise<AssistantResponse> {
  return post<AssistantResponse>('ask', { question })
}

// Check backend availability and response time
export async function checkHealth(): Promise<HealthCheckResult> {
  const startedAt = performance.now()

  const response = await fetch(`${API_BASE_URL}/health`, {
    method: 'GET',
    cache: 'no-store',
    signal: AbortSignal.timeout(90_000),
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const data = await response.json() as HealthResponse

  // Validate the health response structure
  if (
    !data ||
    typeof data.status !== 'string' ||
    typeof data.provider !== 'string' ||
    typeof data.primary_model !== 'string' ||
    typeof data.fallback_model !== 'string'
  ) {
    throw new Error('Invalid health response')
  }

  return {
    data,
    responseTime: Math.round(performance.now() - startedAt),
    checkedAt: new Date().toISOString(),
  }
}