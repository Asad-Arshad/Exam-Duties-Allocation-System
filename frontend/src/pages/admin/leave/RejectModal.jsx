import { useState } from 'react'
import { Alert, Form, Modal } from 'react-bootstrap'
import { X } from 'lucide-react'
import { errorMessage } from '../../../api/errors'
import Avatar from '../../../components/ui/Avatar'
import Button from '../../../components/ui/Button'
import { leavePeriod } from '../../../components/leavePeriod'

export default function RejectModal({ request, onReject, onClose }) {
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    try {
      await onReject(note || null)
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Modal show onHide={onClose} centered>
      <Form onSubmit={submit}>
        <Modal.Header closeButton><Modal.Title className="h5">Reject leave</Modal.Title></Modal.Header>
        <Modal.Body>
          <div className="replace-summary d-flex align-items-center gap-2 mb-3">
            <Avatar name={request.staffName} size={30} />
            <div><div className="fw-semibold">{request.staffName}</div><div className="small text-muted">{leavePeriod(request)}</div></div>
          </div>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form.Group controlId="reject-note">
            <Form.Label>Note for the faculty member (optional)</Form.Label>
            <Form.Control as="textarea" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
            <Form.Text muted>{note.length}/500</Form.Text>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="danger" icon={X} loading={busy}>{busy ? 'Rejecting...' : 'Reject'}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}
