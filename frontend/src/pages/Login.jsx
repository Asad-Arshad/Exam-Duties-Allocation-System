import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Alert, Form } from 'react-bootstrap'
import { ArrowRight, Check, CornerDownLeft, Lock, Mail, Moon, Sun } from 'lucide-react'
import { homeFor, useAuth } from '../auth/useAuth'
import { errorMessage } from '../api/errors'
import Button from '../components/ui/Button'
import Field from '../components/ui/Field'
import usePageTitle from '../hooks/usePageTitle'
import usePointerVars from '../hooks/usePointerVars'
import useTheme from '../hooks/useTheme'
import { useToast } from '../components/ui/useToast'
import BrandPanel from './login/BrandPanel'
import PasswordInput from './login/PasswordInput'

const looksLikeEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

// "ali.raza@edas.test" -> "Ali"; used only to personalise the greeting while typing.
const firstName = (email) => {
  const part = email.split('@')[0].split(/[._-]/)[0]
  return /^[a-z]{2,}$/i.test(part) ? part[0].toUpperCase() + part.slice(1).toLowerCase() : ''
}

const greeting = () => {
  const hour = new Date().getHours()
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

// Sign-in card: tilts with the pointer, greets you by name as you type, shakes on a failed attempt
// and plays a short success state before opening the app.
export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [theme, toggleTheme] = useTheme()
  const cardRef = usePointerVars()
  const toast = useToast()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState('idle')
  usePageTitle('Sign in')

  if (user && state !== 'success') return <Navigate to={homeFor(user)} replace />

  async function submit(event) {
    event.preventDefault()
    setState('busy')
    setError('')
    try {
      const signedIn = await login(form.email, form.password)
      setState('success')
      setTimeout(() => navigate(homeFor(signedIn), { replace: true }), 650)
    } catch (err) {
      setError(errorMessage(err))
      setAttempt((n) => n + 1)
      setState('idle')
    }
  }

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value })
  // Placeholder until the password-reset back end exists.
  const forgotPassword = () => toast({ tone: 'info', title: 'Forgot password', text: 'Password reset is coming soon. For now, ask your exam office admin to reset it.' })
  const name = firstName(form.email)
  const ready = looksLikeEmail(form.email) && form.password.length > 0

  return (
    <div className="login-page">
      <BrandPanel />
      <section className="login-form-panel">
        <button type="button" className="btn btn-ghost btn-icon login-theme" onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
          {theme === 'dark' ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
        </button>
        <div className="login-stack" ref={cardRef}>
          <div className={`login-card ${error ? 'is-error' : ''} ${state === 'success' ? 'is-success' : ''}`} key={attempt} data-tour="login-form">
            <span className="login-glare" aria-hidden />
            <div className="login-card-top">
              <span className="login-secure"><Lock size={13} aria-hidden />Secure sign-in</span>
              <span className="login-greet" aria-live="polite">{greeting()}{name && <>, <strong>{name}</strong></>}</span>
            </div>
            <h1 className="login-title">Welcome back</h1>
            <p className="login-sub">Sign in to manage and view exam duties.</p>
            {error && <Alert variant="danger" className="py-2">{error}</Alert>}
            <Form onSubmit={submit}>
              <Field id="email" label="Email">
                <div className="input-icon position-relative">
                  <Mail size={16} aria-hidden />
                  <Form.Control type="email" value={form.email} onChange={update('email')} required autoFocus autoComplete="username" placeholder="you@university.edu" isInvalid={!!error} className="no-valid-icon" />
                  {looksLikeEmail(form.email) && !error && <span className="email-ok" aria-hidden><Check size={13} /></span>}
                </div>
              </Field>
              <Field id="password" label="Password" className="mb-2">
                <PasswordInput value={form.password} onChange={update('password')} required autoComplete="current-password" placeholder="Your password" isInvalid={!!error}
                  aside={<button type="button" className="forgot-link" onClick={forgotPassword}>Forgot password?</button>} />
              </Field>
              <Button type="submit" variant={state === 'success' ? 'success' : 'primary'} className="w-100 login-submit" loading={state === 'busy'}>
                {state === 'busy' && 'Signing in...'}
                {state === 'success' && <><Check size={18} aria-hidden className="login-check" />Welcome!</>}
                {state === 'idle' && <>Sign in<ArrowRight size={17} aria-hidden className="login-arrow" /></>}
              </Button>
              <div className={`enter-hint ${ready && state === 'idle' ? 'show' : ''}`} aria-hidden>
                Press <kbd><CornerDownLeft size={11} /> Enter</kbd> to sign in
              </div>
            </Form>
          </div>
        </div>
      </section>
    </div>
  )
}
