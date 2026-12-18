import { httpClient } from '@/core/api/httpClient'
import type { DatasetRecord } from '../types'

export const datasetApi = {
  getAll: () => httpClient.get<DatasetRecord[]>('/dataset'),
}
