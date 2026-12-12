import type { AnalysisRequest, ModalityResult, Verdict } from '@/features/analysis'

/**
 * Mock credibility engine. It imitates what the real multimodal model
 * (thesis research, Python backend) will return, using simple heuristics
 * so the UI shows believable, explainable results.
 */

const SENSATIONAL = [
  'shocking', 'miracle', 'secret', 'hiding', "don't want you to know", 'does not want you to know', '100%',
  'guaranteed', 'urgent', 'share before', 'cure', 'exposed', 'they lied', 'сенсация', 'шок', 'срочно',
]

const TRUSTED_DOMAINS = ['reuters.com', 'apnews.com', 'bbc.com', 'kazinform.kz', 'tengrinews.kz', 'gov.kz', 'who.int']

/** Deterministic hash -> same input always gets the same score. */
export function hash(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

const clamp = (n: number) => Math.max(3, Math.min(98, Math.round(n)))

function scoreText(req: AnalysisRequest): ModalityResult {
  const content = `${req.title} ${req.text}`
  const lower = content.toLowerCase()
  const signals: string[] = []
  let score = 82

  const hits = SENSATIONAL.filter((w) => lower.includes(w))
  if (hits.length) {
    score -= hits.length * 9
    signals.push(`Sensational / clickbait vocabulary: ${hits.slice(0, 4).map((h) => `“${h}”`).join(', ')}`)
  }

  const exclamations = (content.match(/!/g) ?? []).length
  if (exclamations >= 2) {
    score -= Math.min(15, exclamations * 3)
    signals.push(`Excessive punctuation: ${exclamations} exclamation marks`)
  }

  const letters = content.replace(/[^A-Za-zА-Яа-я]/g, '')
  const capsRatio = letters.length ? letters.replace(/[^A-ZА-Я]/g, '').length / letters.length : 0
  if (capsRatio > 0.2) {
    score -= 12
    signals.push(`High share of capital letters (${Math.round(capsRatio * 100)}%)`)
  }

  if (!req.sourceUrl) {
    score -= 8
    signals.push('No source URL provided')
  } else if (TRUSTED_DOMAINS.some((d) => req.sourceUrl!.includes(d))) {
    score += 10
    signals.push('Source domain is on the trusted publishers list')
  } else {
    signals.push('Source domain is not in the trusted publishers list')
  }

  if (/\b(19|20)\d{2}\b|according to|reported|said|stated/i.test(req.text)) {
    score += 5
    signals.push('Contains verifiable details (dates, figures or attributions)')
  }

  if (!signals.length) signals.push('Neutral tone, no manipulation patterns found')
  return { modality: 'text', score: clamp(score), signals }
}

function scoreMedia(modality: 'image' | 'video', url: string, textScore: number): ModalityResult {
  // media credibility correlates with text credibility, plus some variation
  const noise = (hash(url) % 31) - 15
  const score = clamp(textScore * 0.6 + 30 + noise)
  const signals =
    modality === 'image'
      ? score < 50
        ? ['Reverse image search: earlier copy found in an unrelated context', 'Error level analysis shows edited regions']
        : ['No earlier copies found online', 'EXIF metadata is consistent with the publication date']
      : score < 50
        ? ['Audio–video desynchronization detected in 2 segments', 'Keyframes match footage from another event']
        : ['No frame-level manipulation detected', 'Speech transcript is consistent with the article text']
  return { modality, score, signals }
}

export function toVerdict(score: number): Verdict {
  if (score >= 70) return 'credible'
  if (score >= 45) return 'questionable'
  return 'fake'
}

/** Late fusion: weighted average of modality scores (text weighs most). */
export function assessCredibility(req: AnalysisRequest) {
  const text = scoreText(req)
  const modalities: ModalityResult[] = [text]
  if (req.imageUrl) modalities.push(scoreMedia('image', req.imageUrl, text.score))
  if (req.videoUrl) modalities.push(scoreMedia('video', req.videoUrl, text.score))

  const weights: Record<ModalityResult['modality'], number> = { text: 0.5, image: 0.25, video: 0.25 }
  const totalWeight = modalities.reduce((sum, m) => sum + weights[m.modality], 0)
  const overallScore = Math.round(modalities.reduce((sum, m) => sum + m.score * weights[m.modality], 0) / totalWeight)

  return { modalities, overallScore, verdict: toVerdict(overallScore) }
}
