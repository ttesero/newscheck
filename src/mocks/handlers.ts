import { delay, http, HttpResponse } from 'msw'
import type { Analysis, AnalysisRequest, Modality, Verdict } from '@/features/analysis'
import type { ProfileUpdate } from '@/features/auth'
import type { DashboardStats } from '@/features/dashboard'
import { config } from '@/core/config'
import { getDataset } from './dataset'
import { analyses, findUserByToken, toPublicUser, users } from './db'
import { assessCredibility } from './scoring'

const API = config.apiBaseUrl

/** Reads the admin "simulate API failures" switch from saved settings. */
function shouldFail(): boolean {
  try {
    const raw = localStorage.getItem(config.storageKeys.settings)
    return raw ? Boolean(JSON.parse(raw).simulateApiErrors) : false
  } catch {
    return false
  }
}

const unauthorized = () => HttpResponse.json({ message: 'Session expired, please sign in again' }, { status: 401 })
const unavailable = () =>
  HttpResponse.json({ message: 'Analysis service is temporarily unavailable (simulated 503)' }, { status: 503 })

/** Regular users only see their own analyses; analysts and admins see all. */
function visibleTo(userId: string, role: string) {
  return role === 'user' ? analyses.filter((a) => a.authorId === userId) : analyses
}

export const handlers = [
  // ---- Auth -----------------------------------------------------------------
  http.post(`${API}/auth/login`, async ({ request }) => {
    await delay(600)
    const { email, password } = (await request.json()) as { email: string; password: string }
    const user = users.find((u) => u.email === email.toLowerCase() && u.password === password)
    if (!user) return HttpResponse.json({ message: 'Invalid email or password' }, { status: 401 })
    return HttpResponse.json({ user: toPublicUser(user), token: `mock-token-${user.id}` })
  }),

  http.get(`${API}/auth/me`, async ({ request }) => {
    await delay(300)
    const user = findUserByToken(request.headers.get('Authorization'))
    return user ? HttpResponse.json(toPublicUser(user)) : unauthorized()
  }),

  http.patch(`${API}/auth/profile`, async ({ request }) => {
    await delay(500)
    const user = findUserByToken(request.headers.get('Authorization'))
    if (!user) return unauthorized()
    const patch = (await request.json()) as ProfileUpdate
    Object.assign(user, patch)
    return HttpResponse.json(toPublicUser(user))
  }),

  // ---- Analyses -------------------------------------------------------------
  http.get(`${API}/analyses`, async ({ request }) => {
    await delay(500)
    const user = findUserByToken(request.headers.get('Authorization'))
    if (!user) return unauthorized()
    const url = new URL(request.url)
    const verdict = url.searchParams.get('verdict') as Verdict | null
    const search = url.searchParams.get('search')?.toLowerCase()

    const result = visibleTo(user.id, user.role)
      .filter((a) => !verdict || a.verdict === verdict)
      .filter((a) => !search || a.title.toLowerCase().includes(search))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    return HttpResponse.json(result)
  }),

  http.get(`${API}/analyses/:id`, async ({ request, params }) => {
    await delay(400)
    const user = findUserByToken(request.headers.get('Authorization'))
    if (!user) return unauthorized()
    const analysis = visibleTo(user.id, user.role).find((a) => a.id === params.id)
    return analysis
      ? HttpResponse.json(analysis)
      : HttpResponse.json({ message: 'Analysis not found' }, { status: 404 })
  }),

  http.post(`${API}/analyses`, async ({ request }) => {
    await delay(1800) // the "model" takes time to process multimodal input
    const user = findUserByToken(request.headers.get('Authorization'))
    if (!user) return unauthorized()
    if (shouldFail()) return unavailable()

    const body = (await request.json()) as AnalysisRequest
    if (!body.title || !body.text || body.text.length < 30) {
      return HttpResponse.json({ message: 'Title and at least 30 characters of text are required' }, { status: 422 })
    }

    const analysis: Analysis = {
      id: `a${Date.now()}`,
      ...body,
      authorId: user.id,
      createdAt: new Date().toISOString(),
      ...assessCredibility(body),
    }
    analyses.unshift(analysis)
    return HttpResponse.json(analysis, { status: 201 })
  }),

  // ---- Stats ----------------------------------------------------------------
  http.get(`${API}/stats`, async ({ request }) => {
    await delay(700)
    const user = findUserByToken(request.headers.get('Authorization'))
    if (!user) return unauthorized()
    if (user.role === 'user') return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    if (shouldFail()) return unavailable()

    const byVerdict: Record<Verdict, number> = { credible: 0, questionable: 0, fake: 0 }
    const modalitySum: Record<Modality, { sum: number; count: number }> = {
      text: { sum: 0, count: 0 },
      image: { sum: 0, count: 0 },
      video: { sum: 0, count: 0 },
    }
    analyses.forEach((a) => {
      byVerdict[a.verdict]++
      a.modalities.forEach((m) => {
        modalitySum[m.modality].sum += m.score
        modalitySum[m.modality].count++
      })
    })

    const days = Array.from({ length: 14 }, (_, i) => {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      d.setDate(d.getDate() - (13 - i))
      return d
    })
    const trend = days.map((day) => {
      const key = day.toDateString()
      const point = { date: day.toISOString(), credible: 0, questionable: 0, fake: 0 }
      analyses.filter((a) => new Date(a.createdAt).toDateString() === key).forEach((a) => point[a.verdict]++)
      return point
    })

    const stats: DashboardStats = {
      total: analyses.length,
      averageScore: Math.round(analyses.reduce((s, a) => s + a.overallScore, 0) / Math.max(1, analyses.length)),
      byVerdict,
      averageByModality: (Object.keys(modalitySum) as Modality[]).map((modality) => ({
        modality,
        count: modalitySum[modality].count,
        average: Math.round(modalitySum[modality].sum / Math.max(1, modalitySum[modality].count)),
      })),
      trend,
      generatedAt: new Date().toISOString(),
    }
    return HttpResponse.json(stats)
  }),

  // ---- Dataset (Assignment 2: 5,000 records) ---------------------------------
  http.get(`${API}/dataset`, async ({ request }) => {
    await delay(500)
    const user = findUserByToken(request.headers.get('Authorization'))
    if (!user) return unauthorized()
    if (user.role === 'user') return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    if (shouldFail()) return unavailable()
    return HttpResponse.json(getDataset())
  }),
]
