import { Navigate } from 'react-router-dom'
import { homeFor, useAuth } from '../auth/useAuth'
import usePageTitle from '../hooks/usePageTitle'
import AuthShell from './login/AuthShell'
import LoginForm from './login/LoginForm'

// Sign-in screen: brand panel and form side by side on desktop, stacked below 1024px.
export default function Login() {
  const { user } = useAuth()
  usePageTitle('Sign in')

  if (user) return <Navigate to={homeFor(user)} replace />

  return <AuthShell><LoginForm /></AuthShell>
}
