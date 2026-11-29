import { useEffect, useState } from 'react'
import { api, clearTokens, refreshTokens, setSessionExpiredHandler, setTokens } from '../api/client'
import { AuthContext } from './useAuth'

// The JWT payload carries "sub" (user id), "role" and "name"; no extra request is needed to know who is logged in.
function userFromToken(token) {
  const bytes = Uint8Array.from(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
  const payload = JSON.parse(new TextDecoder().decode(bytes))
  return { id: Number(payload.sub), role: payload.role, name: payload.name }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  // On load, try to resume the session from the HttpOnly refresh cookie; a 401 just means "not signed in".
  useEffect(() => {
    setSessionExpiredHandler(() => setUser(null))
    refreshTokens()
      .then((tokens) => setUser(userFromToken(tokens.accessToken)))
      .catch(clearTokens)
      .finally(() => setReady(true))
  }, [])

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password })
    setTokens(data)
    const loggedIn = userFromToken(data.accessToken)
    setUser(loggedIn)
    return loggedIn
  }

  async function logout() {
    clearTokens()
    setUser(null)
    await api.post('/auth/logout', {}).catch(() => {})
  }

  return <AuthContext.Provider value={{ user, ready, login, logout }}>{children}</AuthContext.Provider>
}
