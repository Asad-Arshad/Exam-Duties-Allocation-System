import { useState } from 'react'
import { CalendarOff, X } from 'lucide-react'
import { api } from '../../api/client'
import useGet from '../../api/useGet'
import Async from '../../components/ui/Async'
import { StatusBadge } from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import EmptyState from '../../components/ui/EmptyState'
import PageHeader from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/useToast'
import { leavePeriod } from '../../components/leavePeriod'
import { useHubEvent } from '../../realtime/useRealtime'
import LeaveForm from './LeaveForm'

// A faculty member's leave: request form plus their own requests; reloads live when the admin decides.
export default function LeavePage() {
  const state = useGet('/leave-requests/mine')
  const [cancelling, setCancelling] = useState(null)
  const toast = useToast()
  useHubEvent('LeaveDecided', state.reload)

  async function cancel() {
    await api.delete(`/leave-requests/${cancelling.id}`)
    toast({ text: `Leave request for ${leavePeriod(cancelling)} cancelled.` })
    setCancelling(null)
    state.reload()
  }

  return (
    <>
      <PageHeader title="Leave" subtitle="Request time off and follow the decision on each request." />
      <LeaveForm onCreated={state.reload} />
      <h2 className="h5 mb-3" data-tour="leave-list">My requests</h2>
      <Async state={state} empty={<EmptyState icon={CalendarOff} title="No leave requests yet" text="Requests you send appear here with their status." />}>
        {(requests) => (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Dates</th><th>Reason</th><th>Status</th><th>Decision note</th><th className="text-end">Action</th></tr></thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td className="fw-semibold text-nowrap">{leavePeriod(r)}</td>
                    <td>{r.reason ?? '-'}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td className={r.status === 'Rejected' && r.decisionNote ? 'text-danger' : ''}>{r.decisionNote ?? '-'}</td>
                    <td className="text-end">
                      {r.status === 'Pending' && <Button size="sm" variant="outline-danger" icon={X} onClick={() => setCancelling(r)}>Cancel</Button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Async>
      {cancelling && (
        <ConfirmDialog title="Cancel leave request?" confirmLabel="Cancel request" variant="danger" onConfirm={cancel} onClose={() => setCancelling(null)}>
          Your request for <strong>{leavePeriod(cancelling)}</strong> will be withdrawn.
        </ConfirmDialog>
      )}
    </>
  )
}
