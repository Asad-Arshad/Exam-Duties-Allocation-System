import { useState } from 'react'
import { Col, Form, Row } from 'react-bootstrap'
import { BellOff, CalendarClock, CircleAlert, CircleCheck, Mail, RotateCw, SkipForward } from 'lucide-react'
import { reminderListUrl, retryReminder, sendTestReminder } from '../../../api/reminders'
import { errorMessage } from '../../../api/errors'
import useGet from '../../../api/useGet'
import Async from '../../../components/ui/Async'
import { StatusBadge } from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import ConfirmDialog from '../../../components/ui/ConfirmDialog'
import DataTable from '../../../components/ui/DataTable'
import EmptyState from '../../../components/ui/EmptyState'
import PageHeader from '../../../components/ui/PageHeader'
import Pagination from '../../../components/ui/Pagination'
import Skeleton from '../../../components/ui/Skeleton'
import StatCard from '../../../components/ui/StatCard'
import { useToast } from '../../../components/ui/useToast'
import SimulateCard from './SimulateCard'

const statuses = ['Sent', 'Pending', 'Failed', 'Skipped']
const noFilter = { status: '', date: '', staffId: '' }
const time = (t) => t.slice(0, 5)
const sentAt = (iso) => iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '-'

const columns = [
  { label: 'Faculty member', render: (r) => r.staffName },
  { label: 'Paper', render: (r) => <><div className="fw-semibold">{r.courseCode}</div><div className="small text-muted">{r.courseTitle}</div></> },
  { label: 'Room', render: (r) => <span className="text-nowrap">{r.room}</span> },
  { label: 'Duty start', render: (r) => <span className="text-nowrap">{r.date} {time(r.startTime)}</span> },
  { label: 'Before', render: (r) => <span className="text-nowrap">{r.offsetMinutes} min</span> },
  { label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  { label: 'Attempts', render: (r) => r.attemptCount },
  { label: 'Sent', render: (r) => <span className="text-nowrap">{sentAt(r.sentAt)}</span> },
  { label: 'Note', render: (r) => <span className="small text-muted reminder-note" title={r.lastError ?? ''}>{r.lastError ?? '-'}</span> },
]

function Summary({ state }) {
  const cards = [
    ['Sent today', 'sentToday', CircleCheck, 'success'],
    ['Failed today', 'failedToday', CircleAlert, 'danger'],
    ['Skipped today', 'skippedToday', SkipForward, 'info'],
    ['Due in next 24 hours', 'dueNext24Hours', CalendarClock, 'warning'],
  ]
  return (
    <Row xs={1} sm={2} xl={4} className="g-3 mb-4">
      {cards.map(([label, key, icon, tone]) => (
        <Col key={key}>
          {state.data ? <StatCard label={label} value={state.data[key]} icon={icon} tone={tone} /> : <Skeleton height={92} />}
        </Col>
      ))}
    </Row>
  )
}

function Filters({ filter, onChange, faculty }) {
  const set = (name) => (e) => onChange({ ...filter, [name]: e.target.value })
  return (
    <Row className="g-2 mb-3">
      <Form.Group as={Col} xs={12} sm={4} controlId="reminder-status">
        <Form.Label className="small text-muted mb-1">Status</Form.Label>
        <Form.Select value={filter.status} onChange={set('status')}>
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </Form.Select>
      </Form.Group>
      <Form.Group as={Col} xs={12} sm={4} controlId="reminder-date">
        <Form.Label className="small text-muted mb-1">Duty date</Form.Label>
        <Form.Control type="date" value={filter.date} onChange={set('date')} />
      </Form.Group>
      <Form.Group as={Col} xs={12} sm={4} controlId="reminder-person">
        <Form.Label className="small text-muted mb-1">Faculty member</Form.Label>
        <Form.Select value={filter.staffId} onChange={set('staffId')}>
          <option value="">All faculty</option>
          {faculty.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Form.Select>
      </Form.Group>
    </Row>
  )
}

// Admin view of the email duty reminders: today's counts, the filtered list, retry of failed rows and a test email.
export default function RemindersPage() {
  const toast = useToast()
  const [filter, setFilter] = useState(noFilter)
  const [paging, setPaging] = useState({ page: 1, pageSize: 25 })
  const [retrying, setRetrying] = useState(null)
  const [testing, setTesting] = useState(false)
  const summary = useGet('/reminders/summary')
  const list = useGet(reminderListUrl({ ...filter, ...paging }))
  const staff = useGet('/staff')
  const faculty = (staff.data ?? []).filter((s) => s.role === 'Faculty')
  const reload = () => { summary.reload(); list.reload() }

  const changeFilter = (next) => { setFilter(next); setPaging((p) => ({ ...p, page: 1 })) }

  async function sendTest() {
    setTesting(true)
    try {
      toast({ tone: 'success', title: 'Test email sent', text: await sendTestReminder() })
    } catch (err) {
      toast({ tone: 'error', title: 'Test email not sent', text: errorMessage(err) })
    } finally {
      setTesting(false)
    }
  }

  async function retry() {
    try {
      await retryReminder(retrying.id)
      toast({ tone: 'success', title: 'Retry scheduled', text: `The reminder to ${retrying.staffName} is sent on the next check.` })
      setRetrying(null)
      reload()
    } catch (err) {
      if (err.response?.status !== 422) throw err
      toast({ tone: 'warning', title: 'Cannot retry', text: errorMessage(err) })
      setRetrying(null)
    }
  }

  return (
    <>
      <PageHeader title="Reminders" subtitle="Emails sent to faculty before each duty in the latest published roster.">
        <Button variant="outline-primary" icon={Mail} loading={testing} onClick={sendTest}>Send test email to me</Button>
      </PageHeader>
      <Summary state={summary} />
      {import.meta.env.DEV && <SimulateCard onDone={reload} />}
      <Filters filter={filter} onChange={changeFilter} faculty={faculty} />
      <Async state={list}>
        {(page) => page.total === 0
          ? <EmptyState icon={BellOff} title="No reminders yet" text="Reminders appear here once a published duty is less than 45 minutes away." />
          : (
            <>
              <DataTable columns={columns} items={page.items}
                actions={(r) => r.status === 'Failed' && (
                  <Button size="sm" variant="outline-secondary" icon={RotateCw} onClick={() => setRetrying(r)}>Retry</Button>
                )} />
              <Pagination page={paging.page} pageSize={paging.pageSize} total={page.total}
                onPage={(p) => setPaging({ ...paging, page: p })} onPageSize={(n) => setPaging({ page: 1, pageSize: n })} />
            </>
          )}
      </Async>
      {retrying && (
        <ConfirmDialog title="Retry this reminder?" confirmLabel="Retry" onConfirm={retry} onClose={() => setRetrying(null)}>
          The reminder to <strong>{retrying.staffName}</strong> for {retrying.courseCode} is sent again on the next check (within a minute).
        </ConfirmDialog>
      )}
    </>
  )
}
