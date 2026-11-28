import { CalendarCheck2, CheckCircle2, Send, UserRoundCheck } from 'lucide-react'

// Decorative live feed: example events scroll past in a loop (pure CSS), like the notifications EDAS sends.
// The thin bar at the bottom counts down to the next event.
const events = [
  [UserRoundCheck, 'Fatima Noor assigned', 'CS101 · Room 2 · 09:00', '#7f8cf5'],
  [CheckCircle2, 'Leave approved', 'Usman Tariq · Tue 5 Mar', '#34d399'],
  [Send, 'Roster v3 published', '32 duties · faculty notified', '#f5b54a'],
  [CalendarCheck2, 'Vacancy filled', 'PH101 · Main Hall', '#38bdf8'],
]

export default function ActivityTicker() {
  return (
    <div className="ticker" aria-hidden>
      <div className="ticker-head"><span className="alloc-live" />Live activity<span className="ticker-count figures">4 new</span></div>
      <div className="ticker-window">
        <ul className="ticker-track">
          {[...events, events[0]].map(([Icon, title, meta, colour], i) => (
            <li key={i} style={{ '--tone': colour }}>
              <span className="ticker-icon"><Icon size={15} /></span>
              <span className="min-w-0"><strong>{title}</strong><span>{meta}</span></span>
              <span className="ticker-time">just now</span>
            </li>
          ))}
        </ul>
      </div>
      <span className="ticker-progress"><i /></span>
    </div>
  )
}
