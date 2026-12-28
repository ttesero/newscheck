import { Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom'
import { GuestOnlyRoute, ProtectedRoute } from '@/features/auth'
import { UserCrumb } from '@/features/users'
import { AdminLayout } from '@/layouts/AdminLayout'
import { AppLayout } from '@/layouts/AppLayout'
import type { RouteHandle } from '@/layouts/Breadcrumbs'
import { ForbiddenPage, HomeRedirect, NotFoundPage, RouteErrorPage } from '@/pages'
import {
  AdminRolesPage,
  AdminUserPage,
  AdminUsersPage,
  AnalysisDetailsPage,
  AnalyzePage,
  DashboardPage,
  DatasetPage,
  HistoryPage,
  LoginPage,
  ProfilePage,
  SettingsPage,
  UserAccessTab,
  UserActivityTab,
  UserOverviewTab,
} from '@/pages/lazy'
import { Spinner } from '@/shared/ui'

/** Shown while a page chunk is being downloaded. */
const withSuspense = (page: ReactNode) => <Suspense fallback={<Spinner label="Loading page…" />}>{page}</Suspense>

const crumb = (label: RouteHandle['crumb']): RouteHandle => ({ crumb: label })

/**
 * Route tree (see docs/ROUTING.md for the diagram):
 *
 *  /login                         guests only
 *  /  ── ProtectedRoute (signed in) ── AppLayout (sidebar + topbar)
 *     ├─ dashboard, dataset       permission dashboard:view / dataset:view (admin, manager)
 *     ├─ analyze, history, analyses/:id, profile, settings   every role
 *     └─ admin ── ProtectedRoute (users:manage, admin only) ── AdminLayout
 *          ├─ users               list, filters in ?q=&role=&status=
 *          │   └─ :userId ── UserDetailsLayout (loads the user by id)
 *          │        ├─ (index)    overview tab
 *          │        ├─ activity   tab
 *          │        └─ access     tab
 *          └─ roles               permission matrix
 *  /forbidden, *                  403 / 404
 *
 * Exported separately from the browser router so tests can mount the same tree in a memory router.
 */
export const routes: RouteObject[] = [
  {
    errorElement: <RouteErrorPage />,
    children: [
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
                element: <ProtectedRoute permission="dashboard:view" />,
                children: [{ path: 'dashboard', element: withSuspense(<DashboardPage />), handle: crumb('Dashboard') }],
              },
              {
                element: <ProtectedRoute permission="dataset:view" />,
                children: [{ path: 'dataset', element: withSuspense(<DatasetPage />), handle: crumb('Dataset') }],
              },
              { path: 'analyze', element: withSuspense(<AnalyzePage />), handle: crumb('Analyze news') },
              { path: 'history', element: withSuspense(<HistoryPage />), handle: crumb('History') },
              { path: 'analyses/:id', element: withSuspense(<AnalysisDetailsPage />), handle: crumb('Analysis report') },
              { path: 'profile', element: withSuspense(<ProfilePage />), handle: crumb('Profile') },
              { path: 'settings', element: withSuspense(<SettingsPage />), handle: crumb('Settings') },
              {
                path: 'admin',
                element: <ProtectedRoute permission="users:manage" />,
                handle: crumb('Administration'),
                children: [
                  {
                    element: <AdminLayout />,
                    children: [
                      { index: true, element: <Navigate to="users" replace /> },
                      {
                        path: 'users',
                        handle: crumb('Users'),
                        children: [
                          { index: true, element: withSuspense(<AdminUsersPage />) },
                          {
                            path: ':userId',
                            element: withSuspense(<AdminUserPage />),
                            handle: crumb((match) => <UserCrumb userId={match.params.userId ?? ''} />),
                            children: [
                              { index: true, element: withSuspense(<UserOverviewTab />) },
                              { path: 'activity', element: withSuspense(<UserActivityTab />), handle: crumb('Activity') },
                              { path: 'access', element: withSuspense(<UserAccessTab />), handle: crumb('Access') },
                            ],
                          },
                        ],
                      },
                      { path: 'roles', element: withSuspense(<AdminRolesPage />), handle: crumb('Roles & permissions') },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      { path: '/forbidden', element: <ForbiddenPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })
