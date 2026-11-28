import { Form } from 'react-bootstrap'
import { Lock } from 'lucide-react'
import { StatusBadge } from '../../../components/ui/Badge'

const when = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export default function VersionBar({ versions, current, canReplace, onSelect }) {
  return (
    <div className="version-bar" data-tour="versions">
      <Form.Group controlId="version" className="d-flex align-items-center gap-2">
        <Form.Label className="mb-0 small text-muted">Version</Form.Label>
        <Form.Select size="sm" value={current.id} onChange={(e) => onSelect(Number(e.target.value))} style={{ width: 'auto' }}>
          {versions.map((v) => <option key={v.id} value={v.id}>Version {v.versionNo} - {v.status}</option>)}
        </Form.Select>
      </Form.Group>
      <span className="fw-semibold">Showing version {current.versionNo}</span>
      <StatusBadge status={current.status} />
      <span className="small text-muted">
        Created {when(current.createdAt)}{current.publishedAt && ` · published ${when(current.publishedAt)}`}
      </span>
      {!canReplace && <span className="small text-muted d-inline-flex align-items-center gap-1 ms-auto"><Lock size={14} aria-hidden />(older published version - read only)</span>}
    </div>
  )
}
