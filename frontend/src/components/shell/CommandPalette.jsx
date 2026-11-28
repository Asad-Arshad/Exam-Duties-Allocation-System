import { useState } from 'react'
import { Modal } from 'react-bootstrap'
import { CornerDownLeft, Search } from 'lucide-react'

// Ctrl/Cmd+K launcher: type to filter, arrow keys to move, Enter to run, Esc to close.
// commands: [{ id, label, group, icon, hint?, run() }]
export default function CommandPalette({ commands, onClose }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const needle = query.trim().toLowerCase()
  const shown = commands.filter((c) => `${c.label} ${c.group} ${c.hint ?? ''}`.toLowerCase().includes(needle))
  const current = Math.min(active, Math.max(0, shown.length - 1))

  const run = (command) => { onClose(); command.run() }
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((current + 1) % Math.max(1, shown.length)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((current - 1 + shown.length) % Math.max(1, shown.length)) }
    if (e.key === 'Enter' && shown[current]) { e.preventDefault(); run(shown[current]) }
  }

  return (
    <Modal show onHide={onClose} className="palette" aria-label="Command palette" contentClassName="palette-content">
      <div className="palette-search">
        <Search size={18} aria-hidden />
        <input autoFocus value={query} onChange={(e) => { setQuery(e.target.value); setActive(0) }} onKeyDown={onKey}
          placeholder="Search pages and actions..." aria-label="Type a page or action" aria-controls="palette-list"
          aria-activedescendant={shown[current] ? `cmd-${shown[current].id}` : undefined} />
        <kbd>Esc</kbd>
      </div>
      <ul className="palette-list" id="palette-list" role="listbox" aria-label="Results">
        {shown.length === 0 && <li className="palette-empty">No matches for “{query}”.</li>}
        {shown.map((c, i) => {
          const Icon = c.icon
          return (
            <li key={c.id} id={`cmd-${c.id}`} role="option" aria-selected={i === current}
              className={i === current ? 'is-active' : ''} onMouseEnter={() => setActive(i)} onClick={() => run(c)}>
              <span className="palette-icon"><Icon size={16} aria-hidden /></span>
              <span className="palette-label">{c.label}</span>
              <span className="palette-group">{c.group}</span>
              {i === current && <CornerDownLeft size={14} className="palette-enter" aria-hidden />}
            </li>
          )
        })}
      </ul>
      <div className="palette-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Ctrl</kbd>+<kbd>K</kbd> anywhere</span></div>
    </Modal>
  )
}
