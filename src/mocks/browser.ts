import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

/** Browser-side mock API. The same handlers will be reused in tests (msw/node). */
export const worker = setupWorker(...handlers)
