import { useState } from 'react'
import { GripVertical, Search } from 'lucide-react'
import Avatar from '../../../components/ui/Avatar'
import { DRAG_TYPE } from './PersonChip'

// Drag source for drag-and-drop replacement, with each person's duty count in this version so swaps are informed.
// Clicking a person chip in a room is the keyboard-friendly path.
export default function FacultyRail({ faculty, duties }) {
  const [search, setSearch] = useState('')
  const shown = faculty.filter(([, name]) => name.toLowerCase().includes(search.trim().toLowerCase()))
  return (
    <aside className="faculty-rail" data-tour="people">
      <div className="rail-head">
        <span className="fw-semibold">People</span>
        <span className="rail-count">{faculty.length}</span>
      </div>
      <p className="rail-help">Drag a person onto someone in a room to swap them.</p>
      <label className="rail-search">
        <Search size={14} aria-hidden />
        <input type="search" placeholder="Filter people" aria-label="Filter people to drag" value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>
      <ul className="rail-list">
        {shown.map(([id, name]) => (
          <li key={id} className="rail-person" draggable onDragStart={(e) => { e.dataTransfer.setData(DRAG_TYPE, String(id)); e.dataTransfer.effectAllowed = 'copy' }}>
            <GripVertical size={14} className="rail-grip" aria-hidden />
            <Avatar name={name} size={26} />
            <span className="rail-name">{name}</span>
            <span className="rail-duties" title={`${duties[id] ?? 0} duties in this version`}>{duties[id] ?? 0}</span>
          </li>
        ))}
      </ul>
    </aside>
  )
}
