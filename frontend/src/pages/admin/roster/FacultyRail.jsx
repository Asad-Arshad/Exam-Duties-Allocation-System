import { useState } from 'react'
import { Form } from 'react-bootstrap'
import { GripVertical } from 'lucide-react'
import Avatar from '../../../components/ui/Avatar'
import { DRAG_TYPE } from './PersonChip'

// Drag source for drag-and-drop replacement; clicking a chip in a slot is the keyboard-friendly path.
export default function FacultyRail({ faculty }) {
  const [search, setSearch] = useState('')
  const shown = faculty.filter(([, name]) => name.toLowerCase().includes(search.trim().toLowerCase()))
  return (
    <aside className="faculty-rail" data-tour="people">
      <div className="fw-semibold small mb-1">People</div>
      <p className="small text-muted mb-2">Drag a person onto an assigned invigilator to replace them.</p>
      <Form.Control size="sm" type="search" placeholder="Filter people" aria-label="Filter people to drag" value={search} onChange={(e) => setSearch(e.target.value)} className="mb-2" />
      <ul className="list-unstyled d-grid gap-1 mb-0">
        {shown.map(([id, name]) => (
          <li key={id} className="rail-person" draggable onDragStart={(e) => { e.dataTransfer.setData(DRAG_TYPE, String(id)); e.dataTransfer.effectAllowed = 'copy' }}>
            <GripVertical size={14} className="text-muted" aria-hidden /><Avatar name={name} size={22} /><span className="text-truncate small">{name}</span>
          </li>
        ))}
      </ul>
    </aside>
  )
}
