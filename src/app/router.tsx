import { createBrowserRouter } from 'react-router-dom'
import { GuestOnlyRoute, ProtectedRoute } from '@/features/auth'
import { AppLayout } from '@/layouts/AppLayout'
import {
  AnalysisDetailsPage,
  AnalyzePage,
  DashboardPage,
  ForbiddenPage,
  HistoryPage,
  HomeRedirect,
  LoginPage,
  NotFoundPage,
  ProfilePage,
  SettingsPage,
} from '@/pages'

export const router = createBrowserRouter(
  [
    {
      path: '/login',
      element: (
        <GuestOnlyRoute>
          <LoginPage />
        </GuestOnlyRoute>
      ),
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
              children: [{ path: 'dashboard', element: <DashboardPage /> }],
            },
            { path: 'analyze', element: <AnalyzePage /> },
            { path: 'history', element: <HistoryPage /> },
            { path: 'analyses/:id', element: <AnalysisDetailsPage /> },
            { path: 'profile', element: <ProfilePage /> },
            { path: 'settings', element: <SettingsPage /> },
          ],
        },
      ],
    },
    { path: '/forbidden', element: <ForbiddenPage /> },
    { path: '*', element: <NotFoundPage /> },
  ],
  { basename: import.meta.env.BASE_URL },
)
