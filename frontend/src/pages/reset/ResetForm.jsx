import { useState } from 'react'
import { Alert, Form } from 'react-bootstrap'
import { Check, Circle, CircleAlert, KeyRound } from 'lucide-react'
import { isInvalidLink, resetFailureText, resetPassword } from '../../api/passwordReset'
import { errorMessage } from '../../api/errors'
import Button from '../../components/ui/Button'
import PasswordField from '../login/PasswordField'
import { meetsRequirements, requirements, strength } from './passwordRules'

const problems = (v) => ({
  password: !v.password ? 'Enter a new password.' : meetsRequirements(v.password) ? '' : 'Meet every requirement below.',
  confirm: !v.confirm ? 'Re-enter the new password.' : v.confirm === v.password ? '' : 'The passwords do not match.',
})

function StrengthMeter({ password }) {
  const { score, label } = strength(password)
  return (
    <div className="reset-strength" data-score={score}>
      <div className="reset-strength-bars" aria-hidden>{[1, 2, 3, 4].map((i) => <span key={i} className={i <= score ? 'is-on' : ''} />)}</div>
      <span className="reset-strength-label" aria-live="polite">{label && `Strength: ${label}`}</span>
    </div>
  )
}

// New password + confirmation. A 400 without field errors means the link stopped working, so the page switches to the expired state.
export default function ResetForm({ token, onInvalid, onDone }) {
  const [values, setValues] = useState({ password: '', confirm: '' })
  const [errors, setErrors] = useState({ password: '', confirm: '' })
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)

  const field = (name) => ({
    value: values[name],
    onChange: (e) => {
      const next = { ...values, [name]: e.target.value }
      setValues(next)
      if (errors[name]) setErrors({ ...errors, [name]: problems(next)[name] })
    },
    onBlur: () => values[name] && setErrors({ ...errors, [name]: problems(values)[name] }),
  })

  async function submit(event) {
    event.preventDefault()
    const found = problems(values)
    setErrors(found)
    setFailure('')
    if (found.password || found.confirm) return
    setBusy(true)
    try {
      await resetPassword(token, values.password)
      onDone()
    } catch (err) {
      if (isInvalidLink(err)) onInvalid()
      else if (err.response?.status === 400) setErrors({ ...found, password: errorMessage(err) })
      else setFailure(resetFailureText(err))
      setBusy(false)
    }
  }

  return (
    <Form onSubmit={submit} noValidate>
      <fieldset disabled={busy}>
        <PasswordField id="new-password" label="New password" autoComplete="new-password" autoFocus placeholder="Choose a new password"
          error={errors.password} aria-describedby="new-password-help new-password-rules" {...field('password')} />
        <StrengthMeter password={values.password} />
        <ul id="new-password-rules" className="reset-rules">
          {requirements.map((r) => {
            const met = r.test(values.password)
            const Icon = met ? Check : Circle
            return (
              <li key={r.id} className={met ? 'is-met' : ''}>
                <Icon size={14} aria-hidden />{r.label}<span className="visually-hidden">{met ? ' (done)' : ' (not yet)'}</span>
              </li>
            )
          })}
        </ul>
        <PasswordField id="confirm-password" label="Confirm new password" autoComplete="new-password" placeholder="Re-enter the new password"
          error={errors.confirm} {...field('confirm')} />
        <div className={`signin-alert-slot ${failure ? 'is-open' : ''}`}>
          <Alert variant="danger" className="signin-alert" aria-live="assertive">{failure && <><CircleAlert size={17} aria-hidden />{failure}</>}</Alert>
        </div>
        <Button type="submit" variant="primary" className="w-100 signin-submit" loading={busy}>
          {busy ? 'Updating password...' : <>Update password<KeyRound size={16} aria-hidden /></>}
        </Button>
      </fieldset>
    </Form>
  )
}
