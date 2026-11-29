import { CalendarDays, DoorOpen, Layers, TriangleAlert } from 'lucide-react'
import { seatTotals } from './scheduleGroups'

// At-a-glance totals for what the schedule currently shows (after filters).
export default function ScheduleSummary({ days, slots }) {
  const { filled, required } = seatTotals(slots)
  const percent = required ? Math.round((filled / required) * 100) : 100
  const short = slots.filter((s) => s.missing > 0).length
  const sessions = days.reduce((n, d) => n + d.sessions.length, 0)
  const items = [[CalendarDays, days.length, days.length === 1 ? 'day' : 'days'], [Layers, sessions, sessions === 1 ? 'session' : 'sessions'], [DoorOpen, slots.length, slots.length === 1 ? 'room' : 'rooms']]

  return (
    <div className="schedule-summary">
      {items.map(([Icon, value, label]) => (
        <span key={label} className="summary-item"><Icon size={16} aria-hidden /><b className="figures">{value}</b>{label}</span>
      ))}
      <span className="summary-fill">
        <span className="summary-meter" role="progressbar" aria-label="Seats filled" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <i style={{ width: `${percent}%` }} />
        </span>
        <b className="figures">{filled}/{required}</b> seats filled
      </span>
      {short > 0
        ? <span className="summary-alert"><TriangleAlert size={15} aria-hidden />{short} room{short === 1 ? '' : 's'} short</span>
        : <span className="summary-ok">Fully staffed</span>}
    </div>
  )
}
