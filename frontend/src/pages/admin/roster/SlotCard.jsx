import { DoorOpen } from 'lucide-react'
import PersonChip from './PersonChip'

// One room in an exam session: a dot per seat (filled = assigned, hollow = missing) and the assigned people.
export default function SlotCard({ slot, canReplace, onReplace }) {
  const required = slot.people.length + slot.missing
  return (
    <article className={`room-card ${slot.missing ? 'is-short' : ''}`} data-testid="slot-card" data-tour="slot">
      <header className="room-head">
        <span className="room-name"><DoorOpen size={15} aria-hidden />{slot.room}</span>
        <span className={`room-count ${slot.missing ? 'is-short' : ''}`}>{slot.people.length}/{required}</span>
      </header>
      <div className="seat-dots" role="img" aria-label={`${slot.people.length} of ${required} invigilators assigned`}>
        {slot.people.map((p) => <i key={p.assignmentId} className="seat is-filled" />)}
        {Array.from({ length: slot.missing }, (_, i) => <i key={`m${i}`} className="seat is-missing" />)}
      </div>
      <div className="room-people">
        {slot.people.map((p) => <PersonChip key={p.assignmentId} row={p} canReplace={canReplace} onReplace={onReplace} />)}
      </div>
      {slot.missing > 0 && <div className="room-missing">{slot.missing} invigilator{slot.missing === 1 ? '' : 's'} still needed</div>}
    </article>
  )
}
