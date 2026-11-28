import { CalendarCheck2, CheckCircle2, Send, UserRoundCheck } from 'lucide-react'

// Decorative live feed: example events scroll past in a loop (pure CSS), like the notifications EDAS sends.
const events = [
  [UserRoundCheck, 'Fatima Noor assigned', 'CS101 · Room 2 · 09:00', '#4c5bd4'],
  [CheckCircle2, 'Leave approved', 'Usman Tariq · Tue 5 Mar', '#15803d'],
  [Send, 'Roster v3 published', '32 duties · faculty notified', '#e9a23b'],
  [CalendarCheck2, 'Vacancy filled', 'PH101 · Main Hall', '#0e7490'],
]

export default function ActivityTicker() {
  return (
    <div className="ticker" aria-hidden>
      <div className="ticker-head"><span className="alloc-live" />Live activity</div>
      <div className="ticker-window">
        <ul className="ticker-track">
          {[...events, events[0]].map(([Icon, title, meta, colour], i) => (
            <li key={i}>
              <span className="ticker-icon" style={{ background: colour }}><Icon size={15} /></span>
              <span className="min-w-0"><strong>{title}</strong><span>{meta}</span></span>
              <span className="ticker-time">just now</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
