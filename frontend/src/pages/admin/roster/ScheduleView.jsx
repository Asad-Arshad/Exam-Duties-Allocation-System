import { CalendarDays, CalendarSearch, Clock } from 'lucide-react'
import useGet from '../../../api/useGet'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Skeleton from '../../../components/ui/Skeleton'
import { labelOf } from '../../../components/useLookups'
import FacultyRail from './FacultyRail'
import SlotCard from './SlotCard'
import { buildSlots, groupSlots, prettyDate } from './scheduleGroups'

const loading = <div className="d-grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>{[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} height={170} />)}</div>

// Loads the whole version (so slot counts stay true) and applies the filters on screen.
export default function ScheduleView({ versionId, filter, faculty, rooms, canReplace, onReplace }) {
  const rows = useGet(`/rosters/${versionId}`)
  const vacancies = useGet(`/rosters/${versionId}/vacancies`)
  const failed = rows.error || vacancies.error
  if (failed) return <ErrorState message={failed} onRetry={() => { rows.reload(); vacancies.reload() }} />
  if (!rows.data || !vacancies.data) return loading

  const room = filter.roomId && labelOf(rooms, Number(filter.roomId))
  const slots = buildSlots(rows.data, vacancies.data).filter((s) => (!filter.date || s.date === filter.date) && (!room || s.room === room)
    && (!filter.staffId || s.people.some((p) => p.staffId === Number(filter.staffId))))
  const short = slots.filter((s) => s.missing > 0).length

  return (
    <div className="schedule-layout">
      <div className="min-w-0">
        <p className="small text-muted mb-3">{slots.length} room slot(s){short > 0 && <span className="text-danger fw-semibold"> · {short} short of invigilators</span>}</p>
        {slots.length === 0 && <EmptyState icon={CalendarSearch} title="No slots match these filters" text="Clear a filter to see more." />}
        {groupSlots(slots).map(({ date, times }) => (
          <section key={date} className="mb-4">
            <h3 className="schedule-date"><CalendarDays size={16} aria-hidden />{prettyDate(date)}</h3>
            {times.map(({ time, slots: list }) => (
              <div key={time} className="mb-3">
                <div className="schedule-time"><Clock size={14} aria-hidden />{time}</div>
                <div className="slot-grid reveal">{list.map((s) => <SlotCard key={s.key} slot={s} canReplace={canReplace} onReplace={onReplace} />)}</div>
              </div>
            ))}
          </section>
        ))}
      </div>
      {canReplace && <FacultyRail faculty={faculty} />}
    </div>
  )
}
