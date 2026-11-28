import { useState } from 'react'
import { Alert, Modal } from 'react-bootstrap'
import { errorMessage } from '../../api/errors'
import Button from './Button'

// Asks before an action; onConfirm may be async and its API error (e.g. a 409) is shown inside the dialog.
export default function ConfirmDialog({ title, children, confirmLabel = 'Confirm', variant = 'primary', onConfirm, onClose }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function confirm() {
    setBusy(true)
    setError('')
    try {
      await onConfirm()
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Modal show onHide={onClose} centered>
      <Modal.Header closeButton><Modal.Title className="h5">{title}</Modal.Title></Modal.Header>
      <Modal.Body>
        {children}
        {error && <Alert variant="danger" className="mt-3 mb-0">{error}</Alert>}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onClose}>Cancel</Button>
        <Button variant={variant} loading={busy} onClick={confirm}>{confirmLabel}</Button>
      </Modal.Footer>
    </Modal>
  )
}
