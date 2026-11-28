import { useCallback } from 'react'
import { Card, Col, Row } from 'react-bootstrap'
import { Check, Inbox, X } from 'lucide-react'
import useGet from '../../../api/useGet'
import Async from '../../../components/ui/Async'
import Avatar from '../../../components/ui/Avatar'
import { StatusBadge } from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import Skeleton from '../../../components/ui/Skeleton'
import { leavePeriod } from '../../../components/leavePeriod'
import { useHubEvent } from '../../../realtime/useRealtime'

const loading = <Row xs={1} md={2} xl={3} className="g-3">{[1, 2, 3].map((i) => <Col key={i}><Skeleton height={150} /></Col>)}</Row>

export default function LeaveCards({ status, approvingId, onApprove, onReject }) {
  const state = useGet(`/leave-requests?status=${status}`)
  const { reload } = state
  useHubEvent('LeaveRequested', useCallback(() => status === 'Pending' && reload(), [status, reload]))

  return (
    <Async state={state} skeleton={loading} empty={<EmptyState icon={Inbox} title={`No ${status.toLowerCase()} leave requests`} />}>
      {(requests) => (
        <Row xs={1} md={2} xl={3} className="g-3 reveal">
          {requests.map((r) => (
            <Col key={r.id}>
              <Card className="h-100 card-hover" data-testid="leave-card" data-tour="leave-card">
                <Card.Body>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <Avatar name={r.staffName} size={36} />
                    <div className="min-w-0 me-auto"><div className="fw-semibold text-truncate">{r.staffName}</div><div className="small text-muted">Requested {new Date(r.createdAt).toLocaleDateString()}</div></div>
                    <StatusBadge status={r.status} />
                  </div>
                  <div className="fw-semibold">{leavePeriod(r)}</div>
                  <div className="text-muted small">{r.reason ?? 'No reason given'}</div>
                  {r.decisionNote && <div className="mt-2 small callout tone-neutral py-2">Note: {r.decisionNote}</div>}
                </Card.Body>
                {status === 'Pending' && (
                  <Card.Footer className="d-flex gap-2">
                    <Button size="sm" variant="success" icon={Check} loading={approvingId === r.id} onClick={() => onApprove(r)}>Approve</Button>
                    <Button size="sm" variant="outline-danger" icon={X} disabled={approvingId === r.id} onClick={() => onReject(r)}>Reject</Button>
                  </Card.Footer>
                )}
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Async>
  )
}
