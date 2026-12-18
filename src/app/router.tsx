import { Suspense, type ReactNode } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { GuestOnlyRoute, ProtectedRoute } from '@/features/auth'
import { AppLayout } from '@/layouts/AppLayout'
import { ForbiddenPage, HomeRedirect, NotFoundPage } from '@/pages'
import {
  AnalysisDetailsPage,
  AnalyzePage,
  DashboardPage,
  DatasetPage,
  HistoryPage,
  LoginPage,
  ProfilePage,
  SettingsPage,
} from '@/pages/lazy'
import { Spinner } from '@/shared/ui'

/** Shown while a page chunk is being downloaded. */
const withSuspense = (page: ReactNode) => <Suspense fallback={<Spinner label="Loading page…" />}>{page}</Suspense>

export const router = createBrowserRouter(
  [
    {
      path: '/login',
      element: <GuestOnlyRoute>{withSuspense(<LoginPage />)}</GuestOnlyRoute>,
    },
    {
      // every route below requires a signed-in user
      element: <ProtectedRoute />,
      children: [
        {
          element: <AppLayout />,
          children: [
            { index: true, element: <HomeRedirect /> },
            {
              element: <ProtectedRoute allowedRoles={['admin', 'analyst']} />,
              children: [
                { path: 'dashboard', element: withSuspense(<DashboardPage />) },
                { path: 'dataset', element: withSuspense(<DatasetPage />) },
              ],
            },
            { path: 'analyze', element: withSuspense(<AnalyzePage />) },
            { path: 'history', element: withSuspense(<HistoryPage />) },
            { path: 'analyses/:id', element: withSuspense(<AnalysisDetailsPage />) },
            { path: 'profile', element: withSuspense(<ProfilePage />) },
            { path: 'settings', element: withSuspense(<SettingsPage />) },
          ],
        },
      ],
    },
    { path: '/forbidden', element: <ForbiddenPage /> },
    { path: '*', element: <NotFoundPage /> },
  ],
  { basename: import.meta.env.BASE_URL },
)
