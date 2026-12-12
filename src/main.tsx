import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/App'
import { config } from '@/core/config'
import '@/shared/styles/tokens.css'
import '@/shared/styles/global.css'

/** Starts the Mock Service Worker that plays the role of the backend. */
async function enableMocking() {
  if (!config.useMocks) return
  const { worker } = await import('@/mocks/browser')
  await worker.start({
    onUnhandledFrame: 'bypass',
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
  })
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
