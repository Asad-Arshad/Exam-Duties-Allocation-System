import SlotCard from './SlotCard'
import { seatTotals } from './scheduleGroups'
import { clock } from '@/utils/time'

const hm = (t) => clock(t)
const hours = (start, end) => {
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  const minutes = eh * 60 + em - (sh * 60 + sm)
  return minutes % 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes / 60}h`
}

// One exam session on the day's timeline: time on the left, then the course (shown once) and its rooms.
export default function SessionRow({ session, canReplace, onReplace, onOpen }) {
  const { filled, required } = seatTotals(session.slots)
  const short = filled < required
  return (
    <div className="session-row">
      <div className="session-time">
        <span className="session-start figures">{hm(session.startTime)}</span>
        <span className="session-end figures">{hm(session.endTime)}</span>
        <span className="session-length">{hours(session.startTime, session.endTime)}</span>
      </div>
      <div className={`session-body ${short ? 'is-short' : ''}`}>
        <div className="session-head">
          <span className="session-code">{session.courseCode}</span>
          <span className="session-name">{session.courseName}</span>
          <span className={`session-fill ${short ? 'is-short' : ''}`}>
            <span className="session-meter" aria-hidden><i style={{ width: `${required ? (filled / required) * 100 : 100}%` }} /></span>
            {filled}/{required} seats · {session.slots.length} room{session.slots.length === 1 ? '' : 's'}
          </span>
        </div>
        <div className="room-grid reveal">
          {session.slots.map((s) => <SlotCard key={s.key} slot={s} canReplace={canReplace} onReplace={onReplace} onOpen={onOpen} />)}
        </div>
      </div>
    </div>
  )
}
