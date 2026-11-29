import Avatar from '../../components/ui/Avatar'
import { StatusBadge } from '../../components/ui/Badge'

// Decorative "live preview" of the product: a mini roster card, with one row pulsing like a live update.
const rows = [
  ['Ayesha Raza', 'CS101', '09:00', 'Room 1', 'Published'],
  ['Farhan Naqvi', 'MA101', '11:00', 'Main Hall', 'Published'],
  ['Hina Malik', 'PH101', '14:00', 'Room 3', 'Draft', true],
  ['Saad Ahmed', 'EN102', '16:00', 'Room 2', 'Draft'],
]

export default function RosterPreview() {
  return (
    <div className="preview enter" style={{ '--d': '220ms' }} aria-hidden>
      <div className="preview-head">
        <span>Roster · Exam week 10</span>
        <span className="preview-live"><i />Live</span>
      </div>
      <ul className="preview-rows">
        {rows.map(([name, course, time, room, status, live]) => (
          <li key={course} className={live ? 'is-live' : ''}>
            <Avatar name={name} size={30} />
            <span className="preview-course">{course}</span>
            <span className="preview-meta">{time} · {room}</span>
            <StatusBadge status={status} />
          </li>
        ))}
      </ul>
    </div>
  )
}
