import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, CircleCheck, Link2Off, RotateCw, WifiOff } from 'lucide-react'
import { isInvalidLink, validateResetToken } from '../../api/passwordReset'
import { useAuth } from '../../auth/useAuth'
import { BrandMark } from '../../components/shell/Brand'
import Button from '../../components/ui/Button'
import Skeleton from '../../components/ui/Skeleton'
import { useToast } from '../../components/ui/useToast'
import usePageTitle from '../../hooks/usePageTitle'
import AuthShell from '../login/AuthShell'
import ResetForm from './ResetForm'
import ResultState from './ResultState'

const readToken = () => new URLSearchParams(window.location.search).get('token') ?? ''

// status: checking -> ready | invalid | error; ready -> done | invalid.
export default function ResetPassword() {
  usePageTitle('Reset password')
  const navigate = useNavigate()
  const toast = useToast()
  const { user, logout } = useAuth()
  const [token] = useState(readToken)
  const [status, setStatus] = useState(token ? 'checking' : 'invalid')
  const [attempt, setAttempt] = useState(0)

  // The token stays in memory only: removing it from the address bar keeps it out of history, bookmarks and screenshots.
  useEffect(() => { window.history.replaceState(window.history.state, '', window.location.pathname) }, [])

  useEffect(() => {
    if (!token) return undefined
    let active = true
    validateResetToken(token)
      .then(() => active && setStatus('ready'))
      .catch((err) => active && setStatus(isInvalidLink(err) ? 'invalid' : 'error'))
    return () => { active = false }
  }, [token, attempt])

  useEffect(() => {
    if (status !== 'done') return undefined
    const timer = setTimeout(() => {
      toast({ tone: 'success', title: 'Password updated. Please sign in.' })
      navigate('/login', { replace: true })
    }, 2000)
    return () => clearTimeout(timer)
  }, [status, navigate, toast])

  // The server has ended every session of this account; drop this tab's one too so /login shows the form.
  const finish = () => { if (user) logout(); setStatus('done') }
  const retry = () => { setStatus('checking'); setAttempt((n) => n + 1) }
  const back = <Link to="/login" className="signin-link signin-back"><ArrowLeft size={15} aria-hidden />Back to sign in</Link>

  const content = {
    checking: (
      <div className="reset-skeleton" role="status" aria-label="Checking your reset link">
        <Skeleton height={38} width={38} />
        <Skeleton height={32} width="70%" />
        <Skeleton height={16} width="90%" />
        <Skeleton height={64} />
        <Skeleton height={64} />
        <Skeleton height={40} />
      </div>
    ),
    ready: (
      <>
        <BrandMark />
        <h1 className="signin-title">Choose a new password</h1>
        <p className="signin-sub">Pick a password you have not used for EDAS before.</p>
        <ResetForm token={token} onInvalid={() => setStatus('invalid')} onDone={finish} />
        {back}
      </>
    ),
    invalid: (
      <ResultState icon={Link2Off} tone="danger" title="Link expired">
        <p className="signin-sub" role="alert">This link is invalid or has expired. Reset links work once and only for 30 minutes.</p>
        <Button as={Link} to="/forgot-password" variant="primary" className="w-100">Request a new link</Button>
        {back}
      </ResultState>
    ),
    error: (
      <ResultState icon={WifiOff} tone="warning" title="Cannot check this link">
        <p className="signin-sub" role="alert">Cannot reach the server. Check your connection and try again.</p>
        <Button variant="primary" className="w-100" onClick={retry} icon={RotateCw}>Try again</Button>
        {back}
      </ResultState>
    ),
    done: (
      <ResultState icon={CircleCheck} tone="success" title="Password updated">
        <p className="signin-sub" role="status">Your password has been changed and you have been signed out on every device. Taking you to sign in...</p>
        <Link to="/login" replace className="signin-link">Sign in now</Link>
      </ResultState>
    ),
  }[status]

  return (
    <AuthShell>
      <div className="signin-card-wrap enter" style={{ '--d': '120ms' }}>
        <div className="signin-card">{content}</div>
      </div>
    </AuthShell>
  )
}
