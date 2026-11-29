import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Form } from 'react-bootstrap'
import { ArrowLeft, CircleAlert, Mail, MailCheck, Send } from 'lucide-react'
import { requestReset, resetFailureText } from '../../api/passwordReset'
import { BrandMark } from '../../components/shell/Brand'
import Button from '../../components/ui/Button'
import Field from '../../components/ui/Field'
import usePageTitle from '../../hooks/usePageTitle'
import AuthShell from '../login/AuthShell'
import { emailProblem } from '../login/validation'
import ResultState from './ResultState'

const COOLDOWN_SECONDS = 60

// The same success state is shown whether or not the email has an account, so the page never reveals which emails exist.
export default function ForgotPassword() {
  usePageTitle('Forgot password')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  async function send() {
    setFailure('')
    setBusy(true)
    try {
      await requestReset(email.trim())
      setSent(true)
      setCooldown(COOLDOWN_SECONDS)
    } catch (err) {
      setFailure(resetFailureText(err))
    } finally {
      setBusy(false)
    }
  }

  function submit(event) {
    event.preventDefault()
    const problem = emailProblem(email.trim())
    setError(problem)
    if (!problem) send()
  }

  const alert = (
    <div className={`signin-alert-slot ${failure ? 'is-open' : ''}`}>
      <Alert variant="danger" className="signin-alert" aria-live="assertive">{failure && <><CircleAlert size={17} aria-hidden />{failure}</>}</Alert>
    </div>
  )
  const back = <Link to="/login" className="signin-link signin-back"><ArrowLeft size={15} aria-hidden />Back to sign in</Link>

  return (
    <AuthShell>
      <div className="signin-card-wrap enter" style={{ '--d': '120ms' }}>
        <div className="signin-card">
          {sent ? (
            <ResultState icon={MailCheck} tone="success" title="Check your email">
              <p className="signin-sub" role="status">If an account exists for that email, we&apos;ve sent a reset link. Check your inbox and spam folder.</p>
              {alert}
              <Button variant="outline-secondary" className="w-100" onClick={send} loading={busy} disabled={cooldown > 0} icon={Send}>
                {cooldown > 0 ? `Resend link in ${cooldown}s` : 'Resend link'}
              </Button>
              {back}
            </ResultState>
          ) : (
            <>
              <BrandMark />
              <h1 className="signin-title">Forgot password?</h1>
              <p className="signin-sub">Enter the email you sign in with and we&apos;ll send you a link to choose a new password.</p>
              <Form onSubmit={submit} noValidate>
                <fieldset disabled={busy}>
                  <Field id="reset-email" label="Email" error={error} reserve className="mb-1">
                    <div className="input-icon">
                      <Mail size={16} aria-hidden />
                      <Form.Control type="email" autoComplete="username" autoFocus placeholder="name@university.edu" value={email}
                        isInvalid={Boolean(error)} aria-describedby="reset-email-help"
                        onChange={(e) => { setEmail(e.target.value); if (error) setError(emailProblem(e.target.value.trim())) }}
                        onBlur={() => email && setError(emailProblem(email.trim()))} />
                    </div>
                  </Field>
                  {alert}
                  <Button type="submit" variant="primary" className="w-100 signin-submit" loading={busy}>
                    {busy ? 'Sending...' : <>Send reset link<Send size={16} aria-hidden /></>}
                  </Button>
                </fieldset>
              </Form>
              {back}
            </>
          )}
        </div>
      </div>
    </AuthShell>
  )
}
