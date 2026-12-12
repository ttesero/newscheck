/** Lifecycle of any asynchronous operation stored in Redux. */
export type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

/** Converts anything thrown by the data layer into a user-readable message. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (error instanceof Error && error.message) return error.message
  if (typeof error === 'string') return error
  return fallback
}
