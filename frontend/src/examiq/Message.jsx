import { Fragment } from 'react'
import { ArrowUpRight, GraduationCap } from 'lucide-react'

// Renders **bold** segments as <strong> without injecting HTML.
const rich = (text) => text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>))

// Groups consecutive "- " lines into a bullet list and "1. " lines into a numbered list; other lines are paragraphs.
function blocks(lines) {
  const kindOf = (l) => (l.startsWith('- ') ? 'ul' : /^\d+\. /.test(l) ? 'ol' : 'p')
  return lines.reduce((out, line) => {
    const kind = kindOf(line)
    const text = kind === 'p' ? line : line.replace(/^(- |\d+\. )/, '')
    const last = out.at(-1)
    if (kind !== 'p' && last?.kind === kind) last.items.push(text)
    else out.push({ kind, items: [text] })
    return out
  }, [])
}

// One chat bubble; bot answers may carry "open page" buttons (links) that navigate inside EDAS.
export default function Message({ from, lines, links = [], onNavigate }) {
  return (
    <div className={`iq-msg from-${from}`}>
      {from === 'bot' && <span className="iq-avatar" aria-hidden><GraduationCap size={15} /></span>}
      <div className="iq-bubble">
        {blocks(lines).map(({ kind, items }, i) => {
          if (kind === 'p') return <p key={i}>{rich(items[0])}</p>
          const List = kind
          return <List key={i}>{items.map((t, j) => <li key={j}>{rich(t)}</li>)}</List>
        })}
        {links.length > 0 && (
          <div className="iq-links">
            {links.map((l) => <button key={l.to} type="button" className="iq-link" onClick={() => onNavigate(l.to)}>{l.label}<ArrowUpRight size={13} aria-hidden /></button>)}
          </div>
        )}
      </div>
    </div>
  )
}
