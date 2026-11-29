import { useState } from 'react'
import { Form } from 'react-bootstrap'
import { Eye, EyeOff, KeyRound, TriangleAlert } from 'lucide-react'

// Password box with a lock icon, show/hide toggle and a Caps Lock warning; `aside` sits at the right of the warning row.
export default function PasswordInput({ aside, ...props }) {
  const [visible, setVisible] = useState(false)
  const [caps, setCaps] = useState(false)
  const Icon = visible ? EyeOff : Eye
  const checkCaps = (e) => setCaps(e.getModifierState?.('CapsLock') ?? false)

  return (
    <>
      <div className="input-icon position-relative">
        <KeyRound size={16} aria-hidden />
        <Form.Control type={visible ? 'text' : 'password'} className="pe-5 no-valid-icon" onKeyDown={checkCaps} onKeyUp={checkCaps} onBlur={() => setCaps(false)} {...props} />
        {/* The label avoids the word "password" so the field's own label stays unique. */}
        <button type="button" className="btn btn-ghost btn-sm btn-icon position-absolute top-50 end-0 translate-middle-y me-1"
          onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide characters' : 'Show characters'} aria-pressed={visible}>
          <Icon size={17} aria-hidden />
        </button>
      </div>
      <div className="caps-row">
        <div className="caps-warning" aria-live="polite">{caps && <><TriangleAlert size={13} aria-hidden />Caps Lock is on</>}</div>
        {aside}
      </div>
    </>
  )
}
