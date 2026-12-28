import { delay, http, HttpResponse } from 'msw'
import type { Analysis, AnalysisRequest, Modality, Verdict } from '@/features/analysis'
import { can, ROLES, type Permission, type ProfileUpdate, type Role } from '@/features/auth'
import type { DashboardStats } from '@/features/dashboard'
import type { ManagedUser, UserStatus, UserUpdate } from '@/features/users'
import { config } from '@/core/config'
import { getDataset } from './dataset'
import { analyses, findUserByToken, toPublicUser, users, type StoredUser } from './db'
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

const forbidden = () => HttpResponse.json({ message: 'You do not have permission for this action' }, { status: 403 })

/**
 * Server-side access check. The UI hides what a role cannot use, but a user can
 * still type a URL or call the API by hand — so every endpoint checks again.
 * Returns the signed-in user, or a ready 401/403 response.
 */
function authorize(request: Request, permission?: Permission): StoredUser | Response {
  const user = findUserByToken(request.headers.get('Authorization'))
  if (!user) return unauthorized()
  if (permission && !can(user.role, permission)) return forbidden()
  return user
}

/** Regular users only see their own analyses; managers and admins see all. */
function visibleTo(userId: string, role: Role) {
  return can(role, 'analyses:read-all') ? analyses : analyses.filter((a) => a.authorId === userId)
}

/** The admin view of an account: no password, plus statistics. */
const toManagedUser = ({ password: _password, ...user }: StoredUser): ManagedUser => ({
  ...user,
  analysesCount: analyses.filter((a) => a.authorId === user.id).length,
})

export const handlers = [
  // ---- Auth -----------------------------------------------------------------
  http.post(`${API}/auth/login`, async ({ request }) => {
    await delay(600)
    const { email, password } = (await request.json()) as { email: string; password: string }
    const user = users.find((u) => u.email === email.toLowerCase() && u.password === password)
    if (!user) return HttpResponse.json({ message: 'Invalid email or password' }, { status: 401 })
    if (user.status === 'blocked') return HttpResponse.json({ message: 'This account is blocked. Contact an administrator.' }, { status: 403 })
    user.lastActiveAt = new Date().toISOString()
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
    const user = authorize(request, 'dashboard:view')
    if (user instanceof Response) return user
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
    const user = authorize(request, 'dataset:view')
    if (user instanceof Response) return user
    if (shouldFail()) return unavailable()
    return HttpResponse.json(getDataset())
  }),

  // ---- Users (Assignment 3: admin module, permission users:manage) ----------
  http.get(`${API}/users`, async ({ request }) => {
    await delay(450)
    const admin = authorize(request, 'users:manage')
    if (admin instanceof Response) return admin
    if (shouldFail()) return unavailable()

    const url = new URL(request.url)
    const search = url.searchParams.get('search')?.toLowerCase()
    const role = url.searchParams.get('role')
    const status = url.searchParams.get('status')
    const result = users
      .filter((u) => !search || `${u.name} ${u.email} ${u.organization}`.toLowerCase().includes(search))
      .filter((u) => !role || u.role === role)
      .filter((u) => !status || u.status === status)
      .map(toManagedUser)
      .sort((a, b) => a.name.localeCompare(b.name))
    return HttpResponse.json(result)
  }),

  http.get(`${API}/users/:id`, async ({ request, params }) => {
    await delay(350)
    const admin = authorize(request, 'users:manage')
    if (admin instanceof Response) return admin
    const user = users.find((u) => u.id === params.id)
    return user ? HttpResponse.json(toManagedUser(user)) : HttpResponse.json({ message: 'User not found' }, { status: 404 })
  }),

  http.get(`${API}/users/:id/analyses`, async ({ request, params }) => {
    await delay(400)
    const admin = authorize(request, 'users:manage')
    if (admin instanceof Response) return admin
    if (!users.some((u) => u.id === params.id)) return HttpResponse.json({ message: 'User not found' }, { status: 404 })
    const result = analyses.filter((a) => a.authorId === params.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    return HttpResponse.json(result)
  }),

  http.patch(`${API}/users/:id`, async ({ request, params }) => {
    await delay(500)
    const admin = authorize(request, 'users:manage')
    if (admin instanceof Response) return admin
    const user = users.find((u) => u.id === params.id)
    if (!user) return HttpResponse.json({ message: 'User not found' }, { status: 404 })

    const { role, status } = (await request.json()) as UserUpdate
    if (role !== undefined && !ROLES.includes(role)) return HttpResponse.json({ message: 'Unknown role' }, { status: 422 })
    if (status !== undefined && !(['active', 'blocked'] as UserStatus[]).includes(status)) {
      return HttpResponse.json({ message: 'Unknown status' }, { status: 422 })
    }
    // an admin must not lock themselves out (and leave the system without an admin)
    if (user.id === admin.id && ((role && role !== user.role) || (status && status !== user.status))) {
      return HttpResponse.json({ message: 'You cannot change your own role or block your own account' }, { status: 400 })
    }
    if (role) user.role = role
    if (status) user.status = status
    return HttpResponse.json(toManagedUser(user))
  }),
]
