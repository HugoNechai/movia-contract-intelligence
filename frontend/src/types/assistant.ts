import type { Evidence } from './analysis'

export interface ContractSource {
  document: string
  page: number
  score: number
}

export interface AssistantResponse {
  status: 'success' | 'no_evidence' | 'degraded'
  answer: string
  model?: string | null
  sources: ContractSource[]
  evidence?: Evidence[]
}

export interface ConversationEntry {
  id: string
  question: string
  response: AssistantResponse
}
