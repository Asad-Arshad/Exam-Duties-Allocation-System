import { useState } from 'react'
import { Alert, Form, Modal } from 'react-bootstrap'
import { ArrowLeftRight } from 'lucide-react'
import { api } from '@/api/client'
import { errorMessage } from '@/api/errors'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import { clockRange, dmy } from '@/utils/time'

// Swaps one invigilator. The API applies the same rules as automatic allocation and returns 422 with the reason if broken.
export default function ReplaceModal({ versionId, row, faculty, initialStaffId, onDone, onClose }) {
  const [newStaffId, setNewStaffId] = useState(initialStaffId && initialStaffId !== row.staffId ? String(initialStaffId) : '')
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const needle = search.trim().toLowerCase()
  const choices = faculty.filter(([id, name]) => id !== row.staffId && (String(id) === newStaffId || name.toLowerCase().includes(needle)))

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { data } = await api.put(`/rosters/${versionId}/assignments/${row.assignmentId}`, { newStaffId: Number(newStaffId) })
      onDone(data)
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Modal show onHide={onClose} centered>
      <Form onSubmit={submit}>
        <Modal.Header closeButton><Modal.Title className="h5">Replace invigilator</Modal.Title></Modal.Header>
        <Modal.Body>
          <div className="replace-summary mb-3">
            <div className="fw-semibold">{row.courseCode} · {row.courseName}</div>
            <div className="small text-muted">{row.room} · {dmy(row.date)} · {clockRange(row.startTime, row.endTime)}</div>
            <div className="d-flex align-items-center gap-2 mt-2 small">Current: <Avatar name={row.staffName} size={22} /><strong>{row.staffName}</strong></div>
          </div>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form.Control type="search" className="mb-2" placeholder="Search people" aria-label="Search people" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Form.Group controlId="replace-staff">
            <Form.Label>New faculty member</Form.Label>
            <Form.Select htmlSize={7} value={newStaffId} onChange={(e) => { setNewStaffId(e.target.value); setError('') }} required>
              <option value="" disabled>Choose a person...</option>
              {choices.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </Form.Select>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy} disabled={!newStaffId} icon={ArrowLeftRight}>{busy ? 'Checking...' : 'Replace'}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}
