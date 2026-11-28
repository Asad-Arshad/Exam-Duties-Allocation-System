import { useState } from 'react'
import { Alert, Col, Form, Row } from 'react-bootstrap'
import { CalendarPlus, Send } from 'lucide-react'
import { api } from '../../api/client'
import { errorMessage } from '../../api/errors'
import Button from '../../components/ui/Button'
import Field from '../../components/ui/Field'
import Panel from '../../components/ui/Panel'
import { useToast } from '../../components/ui/useToast'

const today = () => new Date().toLocaleDateString('en-CA')
const empty = { startDate: '', endDate: '', reason: '' }

// Inline checks only guide the user; the API enforces the same rules and its 422 reason is shown as-is.
function problems({ startDate, endDate }) {
  return {
    startDate: startDate && startDate < today() ? 'Start date cannot be in the past.' : '',
    endDate: startDate && endDate && endDate < startDate ? 'End date cannot be before the start date.' : '',
  }
}

export default function LeaveForm({ onCreated }) {
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  const invalid = problems(form)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.post('/leave-requests', { ...form, reason: form.reason || null })
      toast({ text: 'Leave request sent for review.' })
      setForm(empty)
      onCreated()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const field = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) })

  return (
    <Panel title="Request leave" icon={CalendarPlus} className="mb-4" data-tour="leave-form">
      {error && <Alert variant="danger">{error}</Alert>}
      <Form onSubmit={submit} noValidate>
        <Row className="g-3">
          <Col md={3}>
            <Field id="leave-start" label="Start date" error={invalid.startDate} className="">
              <Form.Control type="date" min={today()} required isInvalid={!!invalid.startDate} {...field('startDate')} />
            </Field>
          </Col>
          <Col md={3}>
            <Field id="leave-end" label="End date" error={invalid.endDate} className="">
              <Form.Control type="date" min={form.startDate || today()} required isInvalid={!!invalid.endDate} {...field('endDate')} />
            </Field>
          </Col>
          <Col md={6}>
            <Field id="leave-reason" label="Reason (optional)" hint={`${form.reason.length}/500`} className="">
              <Form.Control maxLength={500} placeholder="e.g. Medical appointment" {...field('reason')} />
            </Field>
          </Col>
        </Row>
        <Button type="submit" className="mt-3" icon={Send} loading={busy}
          disabled={!form.startDate || !form.endDate || Boolean(invalid.startDate || invalid.endDate)}>
          {busy ? 'Sending...' : 'Send request'}
        </Button>
      </Form>
    </Panel>
  )
}
