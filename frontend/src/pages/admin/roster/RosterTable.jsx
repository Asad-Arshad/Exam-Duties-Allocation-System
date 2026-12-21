import { ArrowLeftRight } from 'lucide-react'
import useGet from '@/api/useGet'
import Async from '@/components/ui/Async'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import { clockRange, dmy } from '@/utils/time'

// The roster as a table; filters are sent to the API as query parameters.
export default function RosterTable({ versionId, filter, canReplace, onReplace }) {
  const query = new URLSearchParams(Object.entries(filter).filter(([, v]) => v)).toString()
  const state = useGet(`/rosters/${versionId}${query ? `?${query}` : ''}`)

  return (
    <Async state={state} empty={<EmptyState title="No duties match these filters" text="Clear a filter to see more." />}>
      {(rows) => (
        <div className="table-wrap">
          <table className="table table-hover">
            <thead>
              <tr><th>Date</th><th>Time</th><th>Course code</th><th>Course name</th><th>Room</th><th>Faculty member</th>{canReplace && <th className="text-end">Action</th>}</tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.assignmentId}>
                  <td className="text-nowrap">{dmy(r.date)}</td>
                  <td className="text-nowrap">{clockRange(r.startTime, r.endTime)}</td>
                  <td className="fw-semibold">{r.courseCode}</td>
                  <td>{r.courseName}</td>
                  <td>{r.room}</td>
                  <td><span className="d-inline-flex align-items-center gap-2 text-nowrap"><Avatar name={r.staffName} size={24} />{r.staffName}</span></td>
                  {canReplace && <td className="text-end"><Button size="sm" variant="outline-primary" icon={ArrowLeftRight} onClick={() => onReplace(r)}>Replace</Button></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Async>
  )
}
