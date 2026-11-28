import { CheckCircle2, Users } from 'lucide-react'
import useGet from '../../../api/useGet'
import WorkloadChart from '../../../components/charts/WorkloadChart'
import Async from '../../../components/ui/Async'
import EmptyState from '../../../components/ui/EmptyState'
import Panel from '../../../components/ui/Panel'

const time = (row) => `${row.startTime.slice(0, 5)} - ${row.endTime.slice(0, 5)}`

function SimpleTable({ headers, rows, cells }) {
  return (
    <div className="table-wrap">
      <table className="table table-hover">
        <thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{cells(row).map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

const load = (w) => {
  const percent = w.maxDuties ? Math.min(100, Math.round((w.duties / w.maxDuties) * 100)) : 0
  return (
    <div className="d-flex align-items-center gap-2" style={{ minWidth: 120 }}>
      <div className="progress flex-grow-1" aria-hidden><div className={`progress-bar ${percent >= 100 ? 'bg-warning' : ''}`} style={{ width: `${percent}%` }} /></div>
      <span className="small text-muted">{percent}%</span>
    </div>
  )
}

export function Workload({ versionId }) {
  const workload = useGet(`/rosters/${versionId}/workload`)
  const staff = useGet('/staff')
  const state = { data: staff.data && workload.data, error: workload.error || staff.error, reload: () => { workload.reload(); staff.reload() } }
  return (
    <Async state={state} empty={<EmptyState icon={Users} title="No faculty members" />}>
      {(rows) => {
        const maxById = Object.fromEntries(staff.data.map((s) => [s.id, s.maxDuties]))
        const withMax = rows.map((w) => ({ ...w, maxDuties: maxById[w.staffId] }))
        return (
          <>
            <Panel className="mb-3"><WorkloadChart rows={withMax} /></Panel>
            <SimpleTable headers={['Faculty member', 'Duties', 'Total hours', 'Max duties', 'Load']} rows={withMax}
              cells={(w) => [w.staffName, w.duties, w.totalHours, w.maxDuties ?? '-', load(w)]} />
          </>
        )
      }}
    </Async>
  )
}

export const Vacancies = ({ versionId }) => (
  <Async state={useGet(`/rosters/${versionId}/vacancies`)}
    empty={<EmptyState icon={CheckCircle2} title="Fully staffed" text="Every room has all the invigilators it needs." />}>
    {(rows) => (
      <SimpleTable rows={rows} headers={['Date', 'Time', 'Course', 'Room', 'Missing', 'Unavailable', 'Busy (overlap)', 'At duty limit']}
        cells={(v) => [v.date, time(v), v.courseCode, v.room, <span key="m" className="app-badge tone-danger">{v.missing}</span>, v.unavailableCount, v.busyCount, v.atLimitCount]} />
    )}
  </Async>
)
