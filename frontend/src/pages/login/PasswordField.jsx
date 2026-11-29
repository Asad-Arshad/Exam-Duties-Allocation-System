import { useState } from 'react'
import { Form } from 'react-bootstrap'
import { Eye, EyeOff, Lock } from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Field from '../../components/ui/Field'

// Password input with a show/hide toggle and a Caps Lock warning (read from the key event's modifier state).
export default function PasswordField({ id = 'password', label = 'Password', autoComplete = 'current-password', error, ...input }) {
  const [visible, setVisible] = useState(false)
  const [caps, setCaps] = useState(false)
  const checkCaps = (e) => setCaps(e.getModifierState?.('CapsLock') ?? false)

  return (
    <Field id={id} label={label} error={error} reserve className="mb-1" hint={caps && <Badge tone="warning">Caps Lock is on</Badge>}>
      <div className="input-icon">
        <Lock size={16} aria-hidden />
        <Form.Control type={visible ? 'text' : 'password'} autoComplete={autoComplete} className="signin-password"
          isInvalid={Boolean(error)} aria-describedby={`${id}-help`} onKeyDown={checkCaps} onKeyUp={checkCaps}
          {...input} onBlur={(e) => { setCaps(false); input.onBlur?.(e) }} />
        {/* The label avoids the word "password" so the field's own label stays unique for assistive tech. */}
        <Button variant="ghost" className="btn-icon position-absolute top-50 end-0 translate-middle-y" onClick={() => setVisible(!visible)}
          aria-label={visible ? 'Hide characters' : 'Show characters'} aria-pressed={visible} icon={visible ? EyeOff : Eye} />
      </div>
    </Field>
  )
}
