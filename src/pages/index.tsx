import { Link, Navigate, useParams } from 'react-router-dom'
import { AnalysisDetailsContainer, AnalyzeContainer } from '@/features/analysis'
import { LoginContainer, ProfileContainer, useAuth } from '@/features/auth'
import { DashboardContainer } from '@/features/dashboard'
import { HistoryContainer } from '@/features/history'
import { SettingsContainer } from '@/features/settings'
import { AuthLayout } from '@/layouts/AuthLayout'
import { useDocumentTitle } from '@/shared/hooks'
import { EmptyState, PageHeader } from '@/shared/ui'

/**
 * Pages are thin: they set the title and compose feature containers.
 * All logic lives inside the features.
 */

export function LoginPage() {
  useDocumentTitle('Sign in')
  return (
    <AuthLayout>
      <LoginContainer />
    </AuthLayout>
  )
}

export function HomeRedirect() {
  const { hasRole } = useAuth()
  return <Navigate to={hasRole('admin', 'analyst') ? '/dashboard' : '/analyze'} replace />
}

export function DashboardPage() {
  useDocumentTitle('Dashboard')
  return <DashboardContainer />
}

export function AnalyzePage() {
  useDocumentTitle('Analyze news')
  return (
    <>
      <PageHeader title="Analyze news" description="Get a credibility score for text, image and video content" />
      <AnalyzeContainer />
    </>
  )
}

export function HistoryPage() {
  useDocumentTitle('History')
  return (
    <>
      <PageHeader title="History" description="All previously analyzed news" />
      <HistoryContainer />
    </>
  )
}

export function AnalysisDetailsPage() {
  const { id = '' } = useParams()
  useDocumentTitle('Analysis report')
  return <AnalysisDetailsContainer key={id} id={id} />
}

export function ProfilePage() {
  useDocumentTitle('Profile')
  return <ProfileContainer />
}

export function SettingsPage() {
  useDocumentTitle('Settings')
  return <SettingsContainer />
}

export function ForbiddenPage() {
  useDocumentTitle('Access denied')
  return (
    <div className="center-page">
      <EmptyState
        title="403 — Access denied"
        description="Your role does not have permission to open this page."
        action={<Link className="btn btn--primary" to="/">Go home</Link>}
      />
    </div>
  )
}

export function NotFoundPage() {
  useDocumentTitle('Not found')
  return (
    <div className="center-page">
      <EmptyState
        title="404 — Page not found"
        action={<Link className="btn btn--primary" to="/">Go home</Link>}
      />
    </div>
  )
}
