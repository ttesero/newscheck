import { useEffect } from 'react'
import { Provider } from 'react-redux'
import { RouterProvider } from 'react-router-dom'
import { restoreSession } from '@/features/auth'
import { ThemeSync } from '@/features/settings'
import { useAppDispatch } from './hooks'
import { router } from './router'
import { store } from './store'

/** Checks a stored token once on startup. */
function SessionBootstrap() {
  const dispatch = useAppDispatch()
  useEffect(() => {
    dispatch(restoreSession())
  }, [dispatch])
  return null
}

export function App() {
  return (
    <Provider store={store}>
      <ThemeSync />
      <SessionBootstrap />
      <RouterProvider router={router} />
    </Provider>
  )
}
