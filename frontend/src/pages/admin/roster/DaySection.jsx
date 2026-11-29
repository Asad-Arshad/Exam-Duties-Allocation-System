import { useState } from 'react'
import { CalendarDays, ChevronDown, Clock } from 'lucide-react'
import SlotCard from './SlotCard'
import { prettyDate } from './scheduleGroups'

// One exam day in the schedule; the heading collapses or expands its slots.
export default function DaySection({ date, times, canReplace, onReplace }) {
  const [open, setOpen] = useState(true)
  const slots = times.flatMap((t) => t.slots)
  const short = slots.filter((s) => s.missing > 0).length

  return (
    <section id={`day-${date}`} className={`day-section ${open ? '' : 'is-collapsed'}`}>
      <h3 className="schedule-date">
        <button type="button" className="day-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={`day-body-${date}`}>
          <CalendarDays size={16} aria-hidden />
          <span>{prettyDate(date)}</span>
          <span className="day-summary">{slots.length} slot{slots.length === 1 ? '' : 's'}{short > 0 && <b> · {short} short</b>}</span>
          <ChevronDown size={18} className="day-chevron" aria-hidden />
        </button>
      </h3>
      <div id={`day-body-${date}`} className="day-body" hidden={!open}>
        {times.map(({ time, slots: list }) => (
          <div key={time} className="mb-3">
            <div className="schedule-time"><Clock size={14} aria-hidden />{time}</div>
            <div className="slot-grid reveal">{list.map((s) => <SlotCard key={s.key} slot={s} canReplace={canReplace} onReplace={onReplace} />)}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
