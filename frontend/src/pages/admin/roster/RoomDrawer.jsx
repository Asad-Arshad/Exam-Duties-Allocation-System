import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftRight, CalendarDays, Clock, ExternalLink, Sparkles, TriangleAlert } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import Drawer from '@/components/ui/Drawer'
import Skeleton from '@/components/ui/Skeleton'
import RequiredEditor from './RequiredEditor'
import useSlotRecord from './useSlotRecord'
import { ROUTES } from '@/constants/routes'
import { clockRange } from '@/utils/time'

const longDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

// Side panel for one room in the schedule: seats, how many invigilators the room needs (editable; a new draft
// applies the change), why seats are empty, and who is assigned (with Replace).
export default function RoomDrawer({ slot, canReplace, onReplace, onGenerate, onClose }) {
  const { record, loading, error, reload } = useSlotRecord(slot)
  const [saved, setSaved] = useState(null)
  const required = slot.people.length + slot.missing

  return (
    <Drawer title={`${slot.courseCode} · ${slot.room}`} onClose={onClose}>
      <p className="drawer-sub">{slot.courseName}</p>
      <div className="drawer-meta">
        <span><CalendarDays size={14} aria-hidden />{longDate(slot.date)}</span>
        <span><Clock size={14} aria-hidden />{clockRange(slot.startTime, slot.endTime)}</span>
      </div>

      <section className="drawer-block">
        <h3>Seats <span className={slot.missing ? 'text-danger' : 'text-success'}>{slot.people.length} of {required} assigned</span></h3>
        <div className="seat-dots seat-dots-lg" aria-hidden>
          {slot.people.map((p) => <i key={p.assignmentId} className="seat is-filled" />)}
          {Array.from({ length: slot.missing }, (_, i) => <i key={i} className="seat is-missing" />)}
        </div>
      </section>

      <section className="drawer-block">
        <h3>Invigilators required</h3>
        {loading && <Skeleton height={44} />}
        {error && <div className="small text-danger">{error} <button type="button" className="btn btn-link btn-sm p-0" onClick={reload}>Retry</button></div>}
        {!loading && !error && !record && <div className="small text-muted">This room is no longer part of the session. Check Exam Sessions.</div>}
        {record && <RequiredEditor key={record.required} record={record} room={slot.room} onSaved={(n) => { setSaved(n); reload() }} />}
        {saved !== null && (
          <div className="drawer-next">
            The roster still uses the old number. Generate a new draft to apply it.
            <Button size="sm" icon={Sparkles} onClick={onGenerate}>Generate draft</Button>
          </div>
        )}
      </section>

      {slot.missing > 0 && slot.reasons && (
        <section className="drawer-block drawer-warn">
          <h3><TriangleAlert size={15} aria-hidden />Why {slot.missing} seat{slot.missing === 1 ? ' is' : 's are'} empty</h3>
          <ul>
            <li><b>{slot.reasons.unavailable}</b> unavailable at that time</li>
            <li><b>{slot.reasons.busy}</b> already on another duty then</li>
            <li><b>{slot.reasons.atLimit}</b> at their duty limit</li>
          </ul>
        </section>
      )}

      <section className="drawer-block">
        <h3>Invigilators</h3>
        <ul className="drawer-people">
          {slot.people.map((p) => (
            <li key={p.assignmentId}>
              <Avatar name={p.staffName} size={30} /><span className="flex-grow-1">{p.staffName}</span>
              {canReplace && <Button size="sm" variant="outline-primary" icon={ArrowLeftRight} onClick={() => onReplace(p)}>Replace</Button>}
            </li>
          ))}
          {slot.people.length === 0 && <li className="text-muted small">Nobody assigned yet.</li>}
        </ul>
      </section>

      <Link to={ROUTES.adminSessions} className="drawer-link mt-auto"><ExternalLink size={14} aria-hidden />Open Exam Sessions</Link>
    </Drawer>
  )
}
