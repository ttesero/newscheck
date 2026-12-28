import { setupServer } from 'msw/node'
import { handlers } from '@/mocks/handlers'

/** The mock backend for tests — same handlers as the browser worker. */
export const server = setupServer(...handlers)
