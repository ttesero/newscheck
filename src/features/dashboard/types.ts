import type { Modality, Verdict } from '@/features/analysis'

export interface TrendPoint {
  date: string
  credible: number
  questionable: number
  fake: number
}

export interface DashboardStats {
  total: number
  averageScore: number
  byVerdict: Record<Verdict, number>
  averageByModality: Array<{ modality: Modality; average: number; count: number }>
  trend: TrendPoint[]
  generatedAt: string
}
