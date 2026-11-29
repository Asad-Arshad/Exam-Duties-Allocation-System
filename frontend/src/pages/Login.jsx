import { Navigate } from 'react-router-dom'
import { Moon, Sun } from 'lucide-react'
import { homeFor, useAuth } from '../auth/useAuth'
import Button from '../components/ui/Button'
import usePageTitle from '../hooks/usePageTitle'
import useTheme from '../hooks/useTheme'
import BrandPanel from './login/BrandPanel'
import LoginForm from './login/LoginForm'

// Sign-in screen: brand panel and form side by side on desktop, stacked below 1024px.
export default function Login() {
  const { user } = useAuth()
  const [theme, toggleTheme] = useTheme()
  usePageTitle('Sign in')

  if (user) return <Navigate to={homeFor(user)} replace />

  return (
    <div className="signin">
      <BrandPanel />
      <main className="signin-main">
        <Button variant="outline-secondary" className="btn-icon signin-theme" onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} icon={theme === 'dark' ? Sun : Moon} />
        <LoginForm />
      </main>
    </div>
  )
}
