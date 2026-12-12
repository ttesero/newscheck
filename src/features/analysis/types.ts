export type Modality = 'text' | 'image' | 'video'
export type Verdict = 'credible' | 'questionable' | 'fake'

export interface ModalityResult {
  modality: Modality
  /** 0 = certainly false, 100 = fully credible */
  score: number
  /** Human-readable evidence that explains the score */
  signals: string[]
}

export interface Analysis {
  id: string
  title: string
  text: string
  sourceUrl?: string
  imageUrl?: string
  videoUrl?: string
  authorId: string
  createdAt: string
  overallScore: number
  verdict: Verdict
  modalities: ModalityResult[]
}

export interface AnalysisRequest {
  title: string
  text: string
  sourceUrl?: string
  imageUrl?: string
  videoUrl?: string
}

export interface AnalysisQuery {
  verdict?: Verdict
  search?: string
}
