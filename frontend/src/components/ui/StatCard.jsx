import { Card } from 'react-bootstrap'
import { ArrowUpRight } from 'lucide-react'
import useCountUp from '../../hooks/useCountUp'

// A number with its label and icon; with onOpen the whole card is a button (Enter/Space work too).
export default function StatCard({ label, value, icon: Icon, tone = 'accent', hint, onOpen }) {
  const shown = useCountUp(typeof value === 'number' ? value : 0)
  const clickable = onOpen ? {
    role: 'button',
    tabIndex: 0,
    onClick: onOpen,
    onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen() } },
  } : {}
  return (
    <Card className={`h-100 card-hover stat-card ${onOpen ? 'is-clickable' : ''}`} data-testid="stat-card"
      style={{ '--tone-ink': `var(--app-${tone === 'accent' ? 'accent-text' : tone})` }} {...clickable}>
      <Card.Body className="d-flex gap-3 align-items-start">
        <span className={`state-icon stat-icon tone-${tone} mb-0`} style={{ width: '2.5rem', height: '2.5rem', borderRadius: '0.75rem' }}><Icon size={20} aria-hidden /></span>
        <div className="min-w-0">
          <div className="text-muted small fw-medium">{label}</div>
          <div className="stat-value">{typeof value === 'number' ? shown : value}</div>
          {hint && <div className="small text-muted text-truncate">{hint}</div>}
        </div>
        {onOpen && <ArrowUpRight size={16} className="stat-open" aria-hidden />}
      </Card.Body>
    </Card>
  )
}
