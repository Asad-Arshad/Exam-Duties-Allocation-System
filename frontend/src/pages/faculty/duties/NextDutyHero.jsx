import { CalendarClock, Clock } from 'lucide-react'
import { clock } from '@/utils/time'
import { longDate, relativeDay, timeRange } from './dutyTime'

// The next duty styled as an exam admit card: details on the left, a torn-off stub with the room on the right.
export default function NextDutyHero({ duty }) {
  return (
    <section className="admit-card mb-4" aria-label="Next duty" data-tour="next-duty">
      <div className="admit-main">
        <div className="d-flex flex-wrap justify-content-between gap-2 align-items-center">
          <span className="admit-label"><CalendarClock size={15} aria-hidden />Next duty</span>
          <span className="admit-when">{relativeDay(duty.date)}</span>
        </div>
        <div className="admit-code figures">{duty.courseCode}</div>
        <h2 className="admit-course display-font">{duty.courseName}</h2>
        <div className="admit-meta">
          <span>{longDate(duty.date)}</span>
          <span className="d-inline-flex align-items-center gap-1"><Clock size={15} aria-hidden />{timeRange(duty)}</span>
        </div>
      </div>
      <div className="admit-stub">
        <span className="admit-stub-label">Room</span>
        <span className="admit-stub-room display-font">{duty.room}</span>
        <span className="admit-stub-label figures">{clock(duty.startTime)}</span>
      </div>
    </section>
  )
}
