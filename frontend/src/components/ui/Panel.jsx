import { Card } from 'react-bootstrap'

// A white card with an optional icon, title and actions row.
export default function Panel({ title, icon: Icon, actions, children, className = '', bodyClass = '', ...props }) {
  return (
    <Card className={className} {...props}>
      {title && (
        <Card.Header className="d-flex align-items-center gap-2 py-3">
          {Icon && <Icon size={18} className="text-muted" aria-hidden />}
          <h2 className="h6 mb-0 me-auto">{title}</h2>
          {actions}
        </Card.Header>
      )}
      <Card.Body className={bodyClass}>{children}</Card.Body>
    </Card>
  )
}
