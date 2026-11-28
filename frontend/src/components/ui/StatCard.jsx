import { Card } from 'react-bootstrap'
import useCountUp from '../../hooks/useCountUp'

export default function StatCard({ label, value, icon: Icon, tone = 'accent', hint }) {
  const shown = useCountUp(typeof value === 'number' ? value : 0)
  return (
    <Card className="h-100 card-hover stat-card" data-testid="stat-card" style={{ '--tone-ink': `var(--app-${tone === 'accent' ? 'accent-text' : tone})` }}>
      <Card.Body className="d-flex gap-3 align-items-start">
        <span className={`state-icon stat-icon tone-${tone} mb-0`} style={{ width: '2.5rem', height: '2.5rem', borderRadius: '0.75rem' }}><Icon size={20} aria-hidden /></span>
        <div className="min-w-0">
          <div className="text-muted small fw-medium">{label}</div>
          <div className="stat-value">{typeof value === 'number' ? shown : value}</div>
          {hint && <div className="small text-muted text-truncate">{hint}</div>}
        </div>
      </Card.Body>
    </Card>
  )
}
