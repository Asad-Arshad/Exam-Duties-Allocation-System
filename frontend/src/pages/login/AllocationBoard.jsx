import { useEffect, useState } from 'react'
import Avatar from '../../components/ui/Avatar'

// Decorative demo of the allocator on the sign-in page: invigilators drop into rooms for a two-session day.
// Each session has its own people, so nobody sits in two rooms at the same time; the same person may work both sessions.
const rooms = ['Room 1', 'Room 2', 'Main Hall']
const sessions = [['Morning', '9:00 – 12:00'], ['Afternoon', '2:00 – 5:00']]
const cells = [
  ['Ayesha Raza', 'Farhan Naqvi'], ['Hina Malik', 'Saad Ahmed'], ['Zara Khan', 'Usman Butt', 'Maria Iqbal'],
  ['Hina Malik', 'Usman Butt'], ['Bilal Hassan', 'Ayesha Raza'], ['Saad Ahmed', 'Farhan Naqvi', 'Zara Khan'],
]
const total = cells.flat().length
const STEP_MS = 260
const HOLD_MS = 3500

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

export default function AllocationBoard() {
  const [placed, setPlaced] = useState(() => (prefersReducedMotion() ? total : 0))

  useEffect(() => {
    if (prefersReducedMotion()) return undefined
    const delay = placed >= total ? HOLD_MS : STEP_MS
    const timer = setTimeout(() => setPlaced(placed >= total ? 0 : placed + 1), delay)
    return () => clearTimeout(timer)
  }, [placed])

  let seen = 0
  const done = placed >= total
  return (
    <div className="alloc enter" style={{ '--d': '220ms' }} aria-hidden>
      <div className="alloc-head">
        <span>Monday · 2 sessions · 3 rooms</span>
        <span className="alloc-live"><i />{done ? 'Roster ready' : 'Allocating…'}</span>
      </div>
      <div className="alloc-grid">
        <span />
        {rooms.map((room) => <span key={room} className="alloc-room">{room}</span>)}
        {sessions.map(([name, time], s) => [
          <span key={name} className="alloc-session">{name}<small>{time}</small></span>,
          ...rooms.map((room, r) => {
            const people = cells[s * rooms.length + r]
            const start = seen
            seen += people.length
            const shown = people.slice(0, Math.max(0, placed - start))
            return (
              <div key={`${name}-${room}`} className={`alloc-cell ${shown.length === people.length ? 'is-full' : ''}`}>
                {shown.map((person) => <span key={person} className="alloc-person" data-name={person}><Avatar name={person} size={28} /></span>)}
              </div>
            )
          }),
        ])}
      </div>
      <div className="alloc-stats">
        <div><b>{placed}</b><span>duties placed</span></div>
        <div><b>0</b><span>clashes</span></div>
        <div><b>{(placed * 0.08).toFixed(1)}s</b><span>time taken</span></div>
      </div>
    </div>
  )
}
