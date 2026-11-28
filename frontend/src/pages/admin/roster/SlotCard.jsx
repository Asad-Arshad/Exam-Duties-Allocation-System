import { DoorOpen, TriangleAlert } from 'lucide-react'
import PersonChip from './PersonChip'

export default function SlotCard({ slot, canReplace, onReplace }) {
  const required = slot.people.length + slot.missing
  const percent = required ? Math.round((slot.people.length / required) * 100) : 100
  return (
    <article className={`slot-card ${slot.missing ? 'is-short' : ''}`} data-testid="slot-card" data-tour="slot">
      <header className="d-flex justify-content-between gap-2 align-items-start">
        <div className="min-w-0">
          <div className="slot-code">{slot.courseCode}</div>
          <div className="small text-muted text-truncate">{slot.courseName ?? 'Course'}</div>
        </div>
        <span className="app-badge tone-neutral"><DoorOpen size={12} aria-hidden />{slot.room}</span>
      </header>
      <div className="ticket-tear" aria-hidden />
      <div className="d-flex justify-content-between small mb-1">
        <span className="text-muted">Invigilators</span>
        <span className="fw-semibold">{slot.people.length} / {required}</span>
      </div>
      <div className="progress" role="progressbar" aria-label={`${slot.people.length} of ${required} invigilators assigned`} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className={`progress-bar ${slot.missing ? 'bg-danger' : 'bg-success'}`} style={{ width: `${percent}%` }} />
      </div>
      <div className="d-flex flex-wrap gap-1 mt-3">
        {slot.people.map((p) => <PersonChip key={p.assignmentId} row={p} canReplace={canReplace} onReplace={onReplace} />)}
        {slot.missing > 0 && <span className="person-chip is-missing"><TriangleAlert size={14} aria-hidden />{slot.missing} missing</span>}
      </div>
    </article>
  )
}
