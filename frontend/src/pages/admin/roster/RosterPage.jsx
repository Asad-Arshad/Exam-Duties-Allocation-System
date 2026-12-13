import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { Alert, Tab, Tabs } from 'react-bootstrap'
import { BarChart3, Download, History, LayoutGrid, Printer, Send, Sparkles, Table2, TriangleAlert } from 'lucide-react'
import downloadCsv from '@/api/downloadCsv'
import { errorMessage } from '@/api/errors'
import useGet from '@/api/useGet'
import Button from '@/components/ui/Button'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import EmptyState from '@/components/ui/EmptyState'
import ErrorState from '@/components/ui/ErrorState'
import PageHeader from '@/components/ui/PageHeader'
import PrintHeading from '@/components/ui/PrintHeading'
import Skeleton from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/useToast'
import AuditTimeline from './AuditTimeline'
import PublishDialog from './PublishDialog'
import { Vacancies, Workload } from './Reports'
import RosterView from './RosterView'
import useRosterActions from './useRosterActions'
import VersionBar from './VersionBar'

const tabTitle = (Icon, text) => <><Icon size={15} aria-hidden />{text}</>

export default function RosterPage() {
  const { data: versions, error, reload } = useGet('/rosters')
  // ?version=&staffId= let other pages (e.g. leave approval) open a specific version filtered to one faculty member.
  const [params] = useSearchParams()
  const { state: navState } = useLocation()
  const toast = useToast()
  const [selectedId, setSelectedId] = useState(Number(params.get('version')) || null)
  const [dialog, setDialog] = useState(navState?.generate ? 'generate' : null)
  const current = versions?.find((v) => v.id === selectedId) ?? versions?.at(-1)
  const latestPublished = Math.max(0, ...(versions ?? []).filter((v) => v.status === 'Published').map((v) => v.versionNo))
  const canReplace = Boolean(current && (current.status === 'Draft' || current.versionNo === latestPublished))
  const { message, setMessage, revision, stamped, generate, publish, replaced } = useRosterActions({ current, reload, select: setSelectedId, closeDialog: () => setDialog(null) })

  // The dashboard's "Generate draft" arrives with router state; drop it so a reload does not reopen the dialog.
  useEffect(() => { if (navState?.generate) window.history.replaceState({}, '') }, [navState])

  const exportCsv = () => downloadCsv(current.id)
    .then(() => toast({ text: `Version ${current.versionNo} exported as CSV.` }))
    .catch((err) => toast({ tone: 'error', text: errorMessage(err) }))

  return (
    <>
      <PageHeader title="Roster" subtitle="Generate, review, adjust and publish invigilation duties.">
        <Button icon={Sparkles} onClick={() => setDialog('generate')}>Generate draft</Button>
        {current?.status === 'Draft' && <Button variant="success" icon={Send} onClick={() => setDialog('publish')}>Publish</Button>}
        {current && <Button variant="outline-secondary" icon={Download} onClick={exportCsv}>Export CSV</Button>}
        {current && <Button variant="outline-secondary" icon={Printer} onClick={() => window.print()}>Print</Button>}
      </PageHeader>
      {current && <PrintHeading detail={`Roster version ${current.versionNo} (${current.status})`} />}
      {message && <Alert variant={message.variant} dismissible onClose={() => setMessage(null)}>{message.text}</Alert>}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!versions && !error && <Skeleton height={56} />}
      {versions?.length === 0 && <EmptyState icon={Table2} title="No roster yet" text='Click "Generate draft" to allocate duties automatically.' />}
      {current && (
        <>
          <VersionBar versions={versions} current={current} canReplace={canReplace} onSelect={setSelectedId} />
          <Tabs defaultActiveKey="roster" mountOnEnter unmountOnExit className="mb-3" key={`${current.id}-${revision}`}>
            <Tab eventKey="roster" title={tabTitle(LayoutGrid, 'Roster')}>
              <RosterView versionId={current.id} canReplace={canReplace} onChanged={replaced} onGenerate={() => setDialog('generate')} initialStaffId={params.get('staffId') ?? ''} />
            </Tab>
            <Tab eventKey="workload" title={tabTitle(BarChart3, 'Workload')}><Workload versionId={current.id} /></Tab>
            <Tab eventKey="vacancies" title={tabTitle(TriangleAlert, 'Vacancies')}><Vacancies versionId={current.id} /></Tab>
            <Tab eventKey="audit" title={tabTitle(History, 'Audit trail')}><AuditTimeline versionId={current.id} /></Tab>
          </Tabs>
        </>
      )}
      {dialog === 'generate' && (
        <ConfirmDialog title="Generate a new draft?" confirmLabel="Generate" onConfirm={generate} onClose={() => setDialog(null)}>
          A new draft version is allocated automatically from the current sessions, rooms, faculty limits and unavailability. Published versions stay unchanged.
        </ConfirmDialog>
      )}
      {stamped && <div className="stamp-burst" aria-hidden key={stamped}><span>Published</span></div>}
      {dialog === 'publish' && <PublishDialog version={current} onConfirm={publish} onClose={() => setDialog(null)} />}
    </>
  )
}
