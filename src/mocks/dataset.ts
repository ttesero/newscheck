import type { Category, DatasetRecord, Language } from '@/features/dataset/types'
import { toVerdict } from './scoring'

/**
 * Synthetic evaluation dataset: 5,000 news items with per-modality scores.
 * Generated with a seeded random generator, so it is the same on every run
 * (important for repeatable performance measurements).
 */

export const DATASET_SIZE = 5000

/** Small deterministic PRNG (mulberry32). */
function createRandom(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SUBJECTS = [
  'Ministry of Health', 'Astana akimat', 'National Bank', 'University researchers', 'Local residents',
  'National football team', 'Tech startup', 'Energy ministry', 'Insiders', 'Bloggers', 'Experts', 'Doctors',
]
const NEUTRAL_EVENTS = ['announce new rules for', 'report changes in', 'publish data on', 'discuss plans for', 'comment on']
const CLICKBAIT_EVENTS = ['SHOCKING truth about', 'secretly plan changes to', 'are hiding the truth about', 'reveal a miracle in']
const TOPICS: Array<{ topic: string; category: Category }> = [
  { topic: 'public transport', category: 'Society' },
  { topic: 'bread prices', category: 'Economy' },
  { topic: 'vaccination', category: 'Health' },
  { topic: 'the exchange rate', category: 'Economy' },
  { topic: 'school exams', category: 'Society' },
  { topic: 'air pollution', category: 'Science' },
  { topic: 'mobile internet', category: 'Science' },
  { topic: 'housing loans', category: 'Economy' },
  { topic: 'the elections', category: 'Politics' },
  { topic: 'water supply', category: 'Society' },
  { topic: 'football tickets', category: 'Sport' },
  { topic: 'a new hospital', category: 'Health' },
]
const TRUSTED_SOURCES = ['kazinform.kz', 'tengrinews.kz', 'reuters.com', 'apnews.com', 'bbc.com', 'gov.kz', 'who.int']
const DUBIOUS_SOURCES = ['truth-news.example', 'health-secrets.example', 'viral-daily.example', 'insider24.example', 'telegram channel']
const LANGUAGES: Language[] = ['kk', 'ru', 'ru', 'en']

const DAY = 24 * 60 * 60 * 1000
const clampScore = (n: number) => Math.max(2, Math.min(98, Math.round(n)))

function generate(size: number): DatasetRecord[] {
  const random = createRandom(2026)
  const pick = <T,>(list: T[]) => list[Math.floor(random() * list.length)]
  const end = Date.UTC(2026, 11, 1)

  return Array.from({ length: size }, (_, i) => {
    const clickbait = random() < 0.3
    const trusted = !clickbait && random() < 0.6
    const { topic, category } = pick(TOPICS)
    const title = `${pick(SUBJECTS)} ${pick(clickbait ? CLICKBAIT_EVENTS : NEUTRAL_EVENTS)} ${topic}${clickbait ? '!!!' : ''}`
    const source = trusted ? pick(TRUSTED_SOURCES) : pick(DUBIOUS_SOURCES)

    const base = clickbait ? 25 : trusted ? 80 : 55
    const textScore = clampScore(base + (random() - 0.5) * 30)
    const imageScore = random() < 0.65 ? clampScore(textScore * 0.6 + 30 + (random() - 0.5) * 30) : null
    const videoScore = random() < 0.3 ? clampScore(textScore * 0.6 + 30 + (random() - 0.5) * 30) : null

    // late fusion, same weights as the analysis engine: text 50%, image 25%, video 25%
    const parts = [
      { score: textScore, weight: 0.5 },
      ...(imageScore !== null ? [{ score: imageScore, weight: 0.25 }] : []),
      ...(videoScore !== null ? [{ score: videoScore, weight: 0.25 }] : []),
    ]
    const overallScore = Math.round(
      parts.reduce((sum, p) => sum + p.score * p.weight, 0) / parts.reduce((sum, p) => sum + p.weight, 0),
    )

    return {
      id: `n${String(i + 1).padStart(5, '0')}`,
      title,
      source,
      category,
      language: pick(LANGUAGES),
      publishedAt: new Date(end - Math.floor(random() * 730) * DAY - Math.floor(random() * DAY)).toISOString(),
      textScore,
      imageScore,
      videoScore,
      overallScore,
      verdict: toVerdict(overallScore),
    }
  })
}

let cache: DatasetRecord[] | null = null

/** Generated once, then reused for every request. */
export function getDataset(): DatasetRecord[] {
  cache ??= generate(DATASET_SIZE)
  return cache
}
