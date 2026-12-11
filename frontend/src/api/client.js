import axios from 'axios'
import { STORAGE_KEYS } from '@/constants/storageKeys'

// The access token lives only in memory. The refresh token is an HttpOnly cookie set by the API,
// so page scripts (and any injected script) can never read it.
let accessToken = null
let onSessionExpired = () => {}
let refreshing = null

export const api = axios.create({ baseURL: '/api' })

export const getAccessToken = () => accessToken
export const setSessionExpiredHandler = (handler) => { onSessionExpired = handler }

export function setTokens(tokens) {
  accessToken = tokens.accessToken
}

export function clearTokens() {
  accessToken = null
  // Older versions kept the refresh token here; remove any leftover copy.
  sessionStorage.removeItem(STORAGE_KEYS.legacyRefreshToken)
}

// Refresh tokens are single use, so parallel 401s (and React's double effects) must share one refresh call.
export function refreshTokens() {
  refreshing ??= axios.post('/api/auth/refresh', {})
    .then(({ data }) => { setTokens(data); return data })
    .finally(() => { refreshing = null })
  return refreshing
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

api.interceptors.response.use((response) => response, async (error) => {
  const original = error.config
  if (error.response?.status !== 401 || original.retried || original.url?.startsWith('/auth/')) throw error
  original.retried = true
  try {
    await refreshTokens()
  } catch {
    clearTokens()
    onSessionExpired()
    throw error
  }
  return api(original)
})
