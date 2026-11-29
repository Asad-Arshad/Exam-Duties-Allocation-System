import { api } from './client'

// Anonymous endpoints in PasswordResetController (POST forgot-password, GET reset-password/validate, POST reset-password).
export const requestReset = (email) => api.post('/auth/forgot-password', { email })
export const validateResetToken = (token) => api.get('/auth/reset-password/validate', { params: { token } })
export const resetPassword = (token, newPassword) => api.post('/auth/reset-password', { token, newPassword })

// The server answers 400 for both problems: a link problem has no field `errors`, a weak password does.
export const isInvalidLink = (err) => err.response?.status === 400 && !err.response.data?.errors

export function resetFailureText(err) {
  const status = err.response?.status
  if (!err.response) return 'Cannot reach the server. Check your connection and try again.'
  if (status === 429) return 'Too many attempts, please try again later.'
  if (status >= 500) return 'The server is not responding right now. Please try again in a moment.'
  return err.response.data?.title ?? `Request failed (${status}).`
}
