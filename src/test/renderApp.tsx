import { render } from '@testing-library/react'
import { Provider } from 'react-redux'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { routes } from '@/app/router'
import { makeStore } from '@/app/store'
import { config } from '@/core/config'
import type { Role, User } from '@/features/auth'

/** The three demo accounts from the mock database. */
export const DEMO_USERS: Record<Role, User> = {
  admin: {
    id: 'u1',
    name: 'Aigerim Admin',
    email: 'admin@newscheck.kz',
    role: 'admin',
    organization: 'Astana IT University',
    createdAt: '2026-08-01T00:00:00.000Z',
  },
  manager: {
    id: 'u2',
    name: 'Daniyar Manager',
    email: 'manager@newscheck.kz',
    role: 'manager',
    organization: 'Fact-checking lab',
    createdAt: '2026-10-01T00:00:00.000Z',
  },
  user: {
    id: 'u3',
    name: 'Ayaulym User',
    email: 'user@newscheck.kz',
    role: 'user',
    organization: 'Independent reader',
    createdAt: '2026-12-01T00:00:00.000Z',
  },
}

/**
 * Mounts the real route tree at `path`, signed in as `role` (or as a guest).
 * The token is stored too, so API calls are authorized as that user by the mock server.
 */
export function renderApp(path: string, role?: Role) {
  if (role) localStorage.setItem(config.storageKeys.token, `mock-token-${DEMO_USERS[role].id}`)
  const store = makeStore({
    auth: {
      user: role ? DEMO_USERS[role] : null,
      sessionChecked: true,
      loginStatus: 'idle',
      loginError: null,
      profileStatus: 'idle',
      profileError: null,
    },
  })
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const utils = render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  )
  return { ...utils, router, store }
}
