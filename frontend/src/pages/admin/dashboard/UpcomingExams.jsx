import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarClock, ChevronLeft, ChevronRight, Clock, DoorOpen, Users } from 'lucide-react'
import EmptyState from '@/components/ui/EmptyState'
import Panel from '@/components/ui/Panel'
import { relativeDay } from '@/pages/faculty/duties/dutyTime'
import { ROUTES } from '@/constants/routes'
import { clockRange } from '@/utils/time'

const part = (iso, options) => new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, options)

// Horizontal strip of the next exam sessions; arrows scroll it, a card opens Exam Sessions.
export default function UpcomingExams({ exams }) {
  const navigate = useNavigate()
  const strip = useRef(null)
  const scroll = (dir) => strip.current?.scrollBy({ left: dir * strip.current.clientWidth * 0.8, behavior: 'smooth' })
  const arrows = exams.length > 0 && (
    <div className="d-flex gap-1">
      <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => scroll(-1)} aria-label="Scroll to earlier exams"><ChevronLeft size={16} /></button>
      <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => scroll(1)} aria-label="Scroll to later exams"><ChevronRight size={16} /></button>
    </div>
  )

  return (
    <Panel title="Upcoming exams" icon={CalendarClock} actions={arrows} className="mb-4" data-tour="upcoming">
      {exams.length === 0 && <EmptyState icon={CalendarClock} title="No upcoming exams" text="Add exam sessions to see them here." />}
      <ul className="exam-strip" ref={strip}>
        {exams.map((e, i) => (
          <li key={e.id} style={{ animationDelay: `${i * 50}ms` }}>
            <button type="button" className="exam-card" onClick={() => navigate(ROUTES.adminSessions)}>
              <span className="exam-date">
                <span>{part(e.date, { month: 'short' })}</span>
                <strong className="figures">{part(e.date, { day: 'numeric' })}</strong>
                <span>{part(e.date, { weekday: 'short' })}</span>
              </span>
              <span className="exam-body">
                <span className="exam-code">{e.course?.code ?? 'Exam'}</span>
                <span className="exam-title">{e.course?.title}</span>
                <span className="exam-meta">
                  <span><Clock size={12} aria-hidden />{clockRange(e.startTime, e.endTime)}</span>
                  <span><DoorOpen size={12} aria-hidden />{e.rooms}</span>
                  <span><Users size={12} aria-hidden />{e.seats}</span>
                </span>
                <span className="exam-when">{relativeDay(e.date)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
