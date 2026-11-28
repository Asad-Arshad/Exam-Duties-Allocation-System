import { Inbox } from 'lucide-react'

// A blank exam sheet with the state's icon stamped on it.
function PaperArt({ icon: Icon }) {
  return (
    <span className="paper-art" aria-hidden>
      <svg viewBox="0 0 96 104" width="96" height="104">
        <rect x="18" y="10" width="62" height="80" rx="6" className="paper-back" transform="rotate(-6 49 50)" />
        <path d="M14 14a6 6 0 0 1 6-6h40l16 16v66a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z" className="paper-sheet" />
        <path d="M60 8v10a6 6 0 0 0 6 6h10" className="paper-fold" />
        <path d="M26 40h36M26 52h44M26 64h28" className="paper-lines" />
      </svg>
      <span className="paper-stamp"><Icon size={20} /></span>
    </span>
  )
}

export default function EmptyState({ icon = Inbox, title, text, action }) {
  return (
    <div className="state">
      <PaperArt icon={icon} />
      <div className="fw-semibold text-body display-font fs-5">{title}</div>
      {text && <div className="small mt-1">{text}</div>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}
