import { Form } from 'react-bootstrap'

// Label + control + inline message; `reserve` keeps a fixed, politely announced message line (id `${id}-help`) so messages never shift the layout.
export default function Field({ id, label, error, hint, reserve = false, className = 'mb-3', children }) {
  const message = error
    ? <Form.Control.Feedback type="invalid" className={reserve ? 'd-block' : undefined}>{error}</Form.Control.Feedback>
    : hint && <Form.Text muted>{hint}</Form.Text>
  return (
    <Form.Group className={className} controlId={id}>
      <Form.Label>{label}</Form.Label>
      {children}
      {reserve ? <div id={`${id}-help`} className="field-help" aria-live="polite">{message}</div> : message}
    </Form.Group>
  )
}
