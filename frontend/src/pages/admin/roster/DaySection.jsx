import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import SessionRow from './SessionRow'
import { seatTotals } from './scheduleGroups'

const part = (iso, options) => new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, options)

// One exam day: a calendar tile and totals in the header (click to collapse), then its sessions on a timeline.
export default function DaySection({ date, sessions, canReplace, onReplace, onOpen }) {
  const [open, setOpen] = useState(true)
  const slots = sessions.flatMap((s) => s.slots)
  const { filled, required } = seatTotals(slots)
  const short = slots.filter((s) => s.missing > 0).length

  return (
    <section id={`day-${date}`} className={`day-section ${open ? '' : 'is-collapsed'}`}>
      <button type="button" className="day-header" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={`day-body-${date}`}>
        <span className="day-tile" aria-hidden>
          <span>{part(date, { month: 'short' })}</span>
          <strong className="figures">{part(date, { day: 'numeric' })}</strong>
        </span>
        <span className="min-w-0">
          <span className="day-title">{part(date, { weekday: 'long' })}</span>
          <span className="day-sub">{part(date, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        </span>
        <span className="day-stats">
          <span>{sessions.length} session{sessions.length === 1 ? '' : 's'}</span>
          <span>{slots.length} room{slots.length === 1 ? '' : 's'}</span>
          <span className="figures">{filled}/{required} seats</span>
          {short > 0 && <span className="day-short">{short} short</span>}
        </span>
        <ChevronDown size={18} className="day-chevron" aria-hidden />
      </button>
      <div id={`day-body-${date}`} className="day-body" hidden={!open}>
        {sessions.map((s) => <SessionRow key={s.key} session={s} canReplace={canReplace} onReplace={onReplace} onOpen={onOpen} />)}
      </div>
    </section>
  )
}
