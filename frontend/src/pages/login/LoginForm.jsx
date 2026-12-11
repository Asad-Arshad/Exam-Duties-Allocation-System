import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Form } from 'react-bootstrap'
import { ArrowRight, CircleAlert, Mail } from 'lucide-react'
import { homeFor, useAuth } from '@/auth/useAuth'
import { errorMessage } from '@/api/errors'
import Button from '@/components/ui/Button'
import Field from '@/components/ui/Field'
import PasswordField from './PasswordField'
import { emailProblem } from './validation'
import { ROUTES } from '@/constants/routes'
import { STORAGE_KEYS } from '@/constants/storageKeys'

const REMEMBER_KEY = STORAGE_KEYS.rememberedEmail
const passwordProblem = (v) => (v ? '' : 'Enter your password.')
const problems = (values) => ({ email: emailProblem(values.email), password: passwordProblem(values.password) })
const failureText = (err) => {
  const status = err.response?.status
  if (status === 401) return 'Incorrect email or password.'
  return status >= 500 ? 'The server is not responding right now. Please try again in a moment.' : errorMessage(err)
}

const readRemembered = () => { try { return localStorage.getItem(REMEMBER_KEY) ?? '' } catch { return '' } }
// "Remember me" keeps only the email on this device; the password and tokens are never stored here.
const storeRemembered = (email, remember) => {
  try { if (remember) localStorage.setItem(REMEMBER_KEY, email); else localStorage.removeItem(REMEMBER_KEY) } catch { /* storage unavailable */ }
}

export default function LoginForm() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState(() => ({ email: readRemembered(), password: '' }))
  const [remember, setRemember] = useState(() => Boolean(readRemembered()))
  const [errors, setErrors] = useState({ email: '', password: '' })
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)
  const [shake, setShake] = useState(false)

  const field = (name) => ({
    value: values[name],
    onChange: (e) => {
      setValues({ ...values, [name]: e.target.value })
      if (errors[name]) setErrors({ ...errors, [name]: problems({ ...values, [name]: e.target.value })[name] })
    },
    onBlur: () => setErrors({ ...errors, [name]: problems(values)[name] }),
  })

  async function submit(event) {
    event.preventDefault()
    const found = problems(values)
    setErrors(found)
    setFailure('')
    if (found.email || found.password) { setShake(true); return }
    setBusy(true)
    try {
      const user = await login(values.email, values.password)
      storeRemembered(values.email, remember)
      navigate(homeFor(user), { replace: true })
    } catch (err) {
      setFailure(failureText(err))
      setShake(true)
      setBusy(false)
    }
  }

  return (
    // Entrance animation on the wrapper, shake on the card: removing the shake must not replay the entrance.
    <div className="signin-card-wrap enter" style={{ '--d': '120ms' }}>
      <div className={`signin-card ${shake ? 'is-shaking' : ''}`} data-tour="login-form" onAnimationEnd={() => setShake(false)}>
        <h1 className="signin-title">Welcome back</h1>
        <p className="signin-sub">Sign in to manage or view exam duties</p>
        <Form onSubmit={submit} noValidate>
          <fieldset disabled={busy}>
            <Field id="email" label="Email" error={errors.email} reserve className="mb-1">
              <div className="input-icon">
                <Mail size={16} aria-hidden />
                <Form.Control type="email" autoComplete="username" autoFocus placeholder="name@university.edu"
                  isInvalid={Boolean(errors.email)} aria-describedby="email-help" {...field('email')} />
              </div>
            </Field>
            <PasswordField error={errors.password} placeholder="Your password" {...field('password')} />
            <div className="signin-row">
              <Form.Check id="remember" className="signin-remember" label="Remember me" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <Link to={ROUTES.forgotPassword} className="signin-link">Forgot password?</Link>
            </div>
            <div className={`signin-alert-slot ${failure ? 'is-open' : ''}`}>
              <Alert variant="danger" className="signin-alert" aria-live="assertive">{failure && <><CircleAlert size={17} aria-hidden />{failure}</>}</Alert>
            </div>
            <Button type="submit" variant="primary" className="w-100 signin-submit" loading={busy}>
              {busy ? 'Signing in...' : <>Sign in<ArrowRight size={17} aria-hidden /></>}
            </Button>
          </fieldset>
        </Form>
        <p className="signin-access">Need access? Contact your exam coordinator.</p>
      </div>
    </div>
  )
}
