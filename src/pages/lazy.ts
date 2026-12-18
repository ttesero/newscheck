import { lazy } from 'react'

/**
 * Route-level code splitting (Assignment 2): every page is a separate chunk
 * that the browser downloads only when the user opens that page.
 * E.g. the charts library (Recharts) is loaded only with the dashboard.
 */
export const LoginPage = lazy(() => import('@/pages/LoginPage'))
export const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
export const DatasetPage = lazy(() => import('@/pages/DatasetPage'))
export const AnalyzePage = lazy(() => import('@/pages/AnalyzePage'))
export const HistoryPage = lazy(() => import('@/pages/HistoryPage'))
export const AnalysisDetailsPage = lazy(() => import('@/pages/AnalysisDetailsPage'))
export const ProfilePage = lazy(() => import('@/pages/ProfilePage'))
export const SettingsPage = lazy(() => import('@/pages/SettingsPage'))

