import { useState } from 'react'
import { Card, Form } from 'react-bootstrap'
import { FlaskConical, Play } from 'lucide-react'
import { simulateReminders } from '../../../api/reminders'
import { errorMessage } from '../../../api/errors'
import Button from '../../../components/ui/Button'
import { useToast } from '../../../components/ui/useToast'

const labels = [['planned', 'Planned'], ['sent', 'Sent'], ['skipped', 'Skipped'], ['failed', 'Failed']]

// Development only: runs one reminder check as if the local exam-time clock showed the chosen moment.
export default function SimulateCard({ onDone }) {
  const toast = useToast()
  const [nowLocal, setNowLocal] = useState('')
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)

  async function run(event) {
    event.preventDefault()
    setBusy(true)
    try {
      setResult(await simulateReminders(`${nowLocal}:00`))
      onDone()
    } catch (err) {
      toast({ tone: 'error', title: 'Simulation failed', text: errorMessage(err) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="mb-4 reminder-sim">
      <Card.Body>
        <h2 className="h6 d-flex align-items-center gap-2 mb-1"><FlaskConical size={17} aria-hidden />Simulate time</h2>
        <p className="small text-muted mb-3">Development only. Runs the reminder check as if it were this exam-time moment; emails go to the outbox folder.</p>
        <Form onSubmit={run} className="d-flex flex-wrap align-items-end gap-2">
          <Form.Group controlId="simulate-now">
            <Form.Label className="small text-muted mb-1">Pretend the time is</Form.Label>
            <Form.Control type="datetime-local" required value={nowLocal} onChange={(e) => setNowLocal(e.target.value)} />
          </Form.Group>
          <Button type="submit" variant="outline-primary" icon={Play} loading={busy} disabled={!nowLocal}>Run reminder check</Button>
        </Form>
        {result && (
          <dl className="reminder-sim-result" aria-live="polite">
            {labels.map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{result[key]}</dd></div>)}
          </dl>
        )}
      </Card.Body>
    </Card>
  )
}
