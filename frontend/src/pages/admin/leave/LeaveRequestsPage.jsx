import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Tab, Tabs } from 'react-bootstrap'
import { api } from '../../../api/client'
import { errorMessage } from '../../../api/errors'
import PageHeader from '../../../components/ui/PageHeader'
import { useToast } from '../../../components/ui/useToast'
import AffectedDutiesModal from './AffectedDutiesModal'
import LeaveCards from './LeaveCards'
import RejectModal from './RejectModal'

// Admin review of leave requests. Approval returns the duties now clashing with the leave.
export default function LeaveRequestsPage() {
  const { refreshPending } = useOutletContext()
  const toast = useToast()
  const [revision, setRevision] = useState(0)
  const [approvingId, setApprovingId] = useState(null)
  const [rejecting, setRejecting] = useState(null)
  const [approved, setApproved] = useState(null)

  const decided = () => {
    setRevision((r) => r + 1)
    refreshPending()
  }

  async function approve(request) {
    setApprovingId(request.id)
    try {
      const { data } = await api.post(`/leave-requests/${request.id}/approve`)
      toast({ text: `Leave approved for ${request.staffName}.` })
      if (data.affectedDuties.length > 0) setApproved(data)
      decided()
    } catch (err) {
      toast({ tone: 'error', text: errorMessage(err) })
    } finally {
      setApprovingId(null)
    }
  }

  async function reject(note) {
    await api.post(`/leave-requests/${rejecting.id}/reject`, { note })
    toast({ text: `Leave rejected for ${rejecting.staffName}.` })
    setRejecting(null)
    decided()
  }

  return (
    <>
      <PageHeader title="Leave requests" subtitle="Approve or reject faculty leave. Approval marks the days unavailable." />
      <Tabs defaultActiveKey="Pending" mountOnEnter unmountOnExit className="mb-3" key={revision}>
        {['Pending', 'Approved', 'Rejected'].map((status) => (
          <Tab key={status} eventKey={status} title={status}>
            <LeaveCards status={status} approvingId={approvingId} onApprove={approve} onReject={setRejecting} />
          </Tab>
        ))}
      </Tabs>
      {rejecting && <RejectModal request={rejecting} onReject={reject} onClose={() => setRejecting(null)} />}
      {approved && <AffectedDutiesModal result={approved} onClose={() => setApproved(null)} />}
    </>
  )
}
