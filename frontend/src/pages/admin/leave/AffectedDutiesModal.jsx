import { useNavigate } from 'react-router-dom'
import { Modal } from 'react-bootstrap'
import { ArrowRight, TriangleAlert } from 'lucide-react'
import { StatusBadge } from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { rosterFor } from '@/constants/routes'
import { clockRange, dmy } from '@/utils/time'

// Shown after an approval when the faculty member already had duties on those days.
export default function AffectedDutiesModal({ result, onClose }) {
  const navigate = useNavigate()
  const { request, affectedDuties } = result
  // Prefer the published version: that is what faculty see and what needs a replacement first.
  const target = affectedDuties.find((d) => d.versionStatus === 'Published') ?? affectedDuties[0]

  return (
    <Modal show onHide={onClose} size="lg" centered>
      <Modal.Header closeButton><Modal.Title className="h5">Duties affected by this leave</Modal.Title></Modal.Header>
      <Modal.Body>
        <div className="callout tone-warning mb-3">
          <TriangleAlert size={18} aria-hidden className="flex-shrink-0" />
          <span><strong>{request.staffName}</strong> is now unavailable on these days but still has these duties. Replace them in the roster.</span>
        </div>
        <div className="table-wrap">
          <table className="table table-sm">
            <thead><tr><th>Roster</th><th>Date</th><th>Time</th><th>Course</th><th>Room</th></tr></thead>
            <tbody>
              {affectedDuties.map((d) => (
                <tr key={`${d.rosterVersionId}-${d.assignmentId}`}>
                  <td className="text-nowrap">Version {d.versionNo} <StatusBadge status={d.versionStatus} /></td>
                  <td className="text-nowrap">{dmy(d.date)}</td>
                  <td className="text-nowrap">{clockRange(d.startTime, d.endTime)}</td>
                  <td>{d.courseCode}</td><td>{d.room}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onClose}>Later</Button>
        <Button icon={ArrowRight} onClick={() => navigate(rosterFor(target.rosterVersionId, request.staffId))}>Go to roster</Button>
      </Modal.Footer>
    </Modal>
  )
}
