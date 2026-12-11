import { useNavigate } from 'react-router-dom'
import { Download, Plane, Sparkles, Table2 } from 'lucide-react'
import downloadCsv from '@/api/downloadCsv'
import { errorMessage } from '@/api/errors'
import Button from '@/components/ui/Button'
import Panel from '@/components/ui/Panel'
import { useToast } from '@/components/ui/useToast'
import { ROUTES } from '@/constants/routes'

// Buttons (not links) so they never clash with the sidebar link names.
export default function QuickActions({ latest }) {
  const navigate = useNavigate()
  const toast = useToast()
  const exportCsv = () => downloadCsv(latest.id)
    .then(() => toast({ text: `Version ${latest.versionNo} exported as CSV.` }))
    .catch((err) => toast({ tone: 'error', text: errorMessage(err) }))

  return (
    <Panel title="Quick actions" icon={Sparkles} data-tour="quick-actions">
      <div className="d-grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
        <Button icon={Sparkles} onClick={() => navigate(ROUTES.adminRoster, { state: { generate: true } })}>Generate draft</Button>
        <Button variant="outline-secondary" icon={Table2} onClick={() => navigate(ROUTES.adminRoster)}>View roster</Button>
        <Button variant="outline-secondary" icon={Download} disabled={!latest} onClick={exportCsv}>Export CSV</Button>
        <Button variant="outline-secondary" icon={Plane} onClick={() => navigate(ROUTES.adminLeave)}>Review leave</Button>
      </div>
    </Panel>
  )
}
