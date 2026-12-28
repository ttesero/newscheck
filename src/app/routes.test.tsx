import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Role } from '@/features/auth'
import { renderApp } from '@/test/renderApp'

/**
 * Unauthorized access scenarios (Assignment 3, task 3.5).
 * The real route tree is mounted in a memory router; only the URL and the role change.
 */
describe('protected routes: who is NOT let in', () => {
  it('a guest opening an admin page is sent to /login, and the wanted address is remembered', async () => {
    const { router } = renderApp('/admin/users?role=manager')
    expect(await screen.findByRole('button', { name: /sign in/i })).toBeTruthy()
    expect(router.state.location.pathname).toBe('/login')
    expect(router.state.location.state).toEqual({ from: '/admin/users?role=manager' })
  })

  const forbidden: Array<[Role, string]> = [
    ['user', '/dashboard'],
    ['user', '/dataset'],
    ['user', '/admin'],
    ['user', '/admin/users/u1/access'],
    ['manager', '/admin'],
    ['manager', '/admin/users'],
    ['manager', '/admin/roles'],
  ]

  it.each(forbidden)('%s opening %s gets 403', async (role, path) => {
    const { router } = renderApp(path, role)
    expect(await screen.findByText('403 — Access denied')).toBeTruthy()
    expect(router.state.location.pathname).toBe('/forbidden')
  })
})

describe('protected routes: who IS let in', () => {
  const allowed: Array<[Role, string]> = [
    ['user', '/analyze'],
    ['user', '/history'],
    ['manager', '/dashboard'],
    ['manager', '/history'],
    ['admin', '/admin/roles'],
  ]

  it.each(allowed)('%s can open %s', async (role, path) => {
    const { router } = renderApp(path, role)
    await waitFor(() => expect(document.querySelector('.breadcrumbs')).toBeTruthy())
    expect(screen.queryByText('403 — Access denied')).toBeNull()
    expect(router.state.location.pathname).toBe(path)
  })

  it('admin: /admin redirects to the users list, which is loaded from the API', async () => {
    const { router } = renderApp('/admin', 'admin')
    expect(await screen.findByText('Madina Seitkali')).toBeTruthy()
    expect(router.state.location.pathname).toBe('/admin/users')
  })
})

describe('nested routes and URL parameters', () => {
  it('a deep link to a user tab loads the user by :userId and builds the breadcrumbs', async () => {
    renderApp('/admin/users/u4/activity', 'admin')
    const crumbs = await screen.findByRole('navigation', { name: 'Breadcrumb' })
    await waitFor(() => expect(within(crumbs).getByText('Madina Seitkali')).toBeTruthy())
    expect(within(crumbs).getByText('Activity')).toBeTruthy()
    // the activity tab is a nested route that loads the user's analyses
    await waitFor(() => expect(document.querySelectorAll('.tab-panel tbody tr').length).toBeGreaterThan(0))
  })

  it('an unknown :userId shows "User not found" instead of crashing', async () => {
    renderApp('/admin/users/u999', 'admin')
    expect(await screen.findByText('404 — User not found')).toBeTruthy()
  })

  it('query-string filters are applied on first load', async () => {
    renderApp('/admin/users?status=blocked', 'admin')
    expect(await screen.findByText('Timur Bekov')).toBeTruthy()
    expect(screen.queryByText('Madina Seitkali')).toBeNull()
    expect((screen.getByLabelText('Filter by status') as HTMLSelectElement).value).toBe('blocked')
  })
})

describe('menu shows only what the role can open', () => {
  it.each([
    ['user', ['Analyze news', 'History'], ['Dashboard', 'Dataset', 'Admin']],
    ['manager', ['Dashboard', 'Dataset', 'History'], ['Admin']],
    ['admin', ['Dashboard', 'Dataset', 'Admin'], []],
  ] as Array<[Role, string[], string[]]>)('%s', async (role, visible, hidden) => {
    renderApp('/profile', role)
    const nav = await screen.findByRole('navigation', { name: 'Main' })
    visible.forEach((label) => expect(within(nav).queryByText(label)).toBeTruthy())
    hidden.forEach((label) => expect(within(nav).queryByText(label)).toBeNull())
  })
})
