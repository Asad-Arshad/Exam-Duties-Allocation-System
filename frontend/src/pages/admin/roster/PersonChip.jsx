import { useState } from 'react'
import Avatar from '../../../components/ui/Avatar'

export const DRAG_TYPE = 'application/x-edas-staff'

// An assigned invigilator. Click (or Enter) opens Replace; dropping another person on it opens Replace with that person chosen.
export default function PersonChip({ row, canReplace, onReplace }) {
  const [over, setOver] = useState(false)
  const content = <><Avatar name={row.staffName} size={22} /><span className="text-truncate">{row.staffName}</span></>
  if (!canReplace) return <span className="person-chip">{content}</span>

  const accepts = (e) => e.dataTransfer.types.includes(DRAG_TYPE)
  return (
    <button type="button" className={`person-chip is-action ${over ? 'drop-over' : ''}`} onClick={() => onReplace(row)}
      aria-label={`Replace ${row.staffName}`} title="Click to replace, or drop a person here"
      draggable onDragStart={(e) => e.dataTransfer.setData(DRAG_TYPE, String(row.staffId))}
      onDragOver={(e) => { if (accepts(e)) { e.preventDefault(); setOver(true) } }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); onReplace(row, Number(e.dataTransfer.getData(DRAG_TYPE))) }}>
      {content}
    </button>
  )
}
