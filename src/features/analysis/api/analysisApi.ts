import { httpClient } from '@/core/api/httpClient'
import type { Analysis, AnalysisQuery, AnalysisRequest } from '../types'

export const analysisApi = {
  create: (request: AnalysisRequest) => httpClient.post<Analysis>('/analyses', request),
  list: (query: AnalysisQuery = {}, signal?: AbortSignal) =>
    httpClient.get<Analysis[]>('/analyses', { query: { verdict: query.verdict, search: query.search }, signal }),
  getById: (id: string) => httpClient.get<Analysis>(`/analyses/${id}`),
}
