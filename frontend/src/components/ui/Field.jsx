import { Form } from 'react-bootstrap'

// Label + control + inline error; the control is passed as children so any input type fits.
export default function Field({ id, label, error, hint, className = 'mb-3', children }) {
  return (
    <Form.Group className={className} controlId={id}>
      <Form.Label>{label}</Form.Label>
      {children}
      {error ? <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback> : hint && <Form.Text muted>{hint}</Form.Text>}
    </Form.Group>
  )
}
