/*крч общие настройки аппки, значения берутся из process.env поэтому можно свичится между фейк апи и реал сервером не меняя код */
export const config = {
  apiBaseUrl: import.meta.env.VITE_API_URL ?? '/api',
  useMocks: (import.meta.env.VITE_USE_MOCKS ?? 'true') === 'true',
  storageKeys: {
    token: 'newscheck:token',
    settings: 'newscheck:settings',
  },
} as const
