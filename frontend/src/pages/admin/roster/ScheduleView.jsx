import { CalendarSearch } from 'lucide-react'
import useGet from '../../../api/useGet'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Skeleton from '../../../components/ui/Skeleton'
import { labelOf } from '../../../components/useLookups'
import DayNav from './DayNav'
import DaySection from './DaySection'
import FacultyRail from './FacultyRail'
import ScheduleSummary from './ScheduleSummary'
import { buildSlots, groupSlots } from './scheduleGroups'

const loading = <div className="d-grid gap-3"><Skeleton height={56} />{[1, 2, 3].map((i) => <Skeleton key={i} height={200} />)}</div>

// Loads the whole version (so seat counts stay true) and applies the filters on screen.
export default function ScheduleView({ versionId, filter, faculty, rooms, canReplace, onReplace, onOpen }) {
  const rows = useGet(`/rosters/${versionId}`)
  const vacancies = useGet(`/rosters/${versionId}/vacancies`)
  const failed = rows.error || vacancies.error
  if (failed) return <ErrorState message={failed} onRetry={() => { rows.reload(); vacancies.reload() }} />
  if (!rows.data || !vacancies.data) return loading

  const room = filter.roomId && labelOf(rooms, Number(filter.roomId))
  const slots = buildSlots(rows.data, vacancies.data).filter((s) => (!filter.date || s.date === filter.date) && (!room || s.room === room)
    && (!filter.staffId || s.people.some((p) => p.staffId === Number(filter.staffId))))
  const days = groupSlots(slots)
  const duties = rows.data.reduce((counts, r) => ({ ...counts, [r.staffId]: (counts[r.staffId] ?? 0) + 1 }), {})

  return (
    <div className="schedule-layout">
      <div className="min-w-0">
        <ScheduleSummary days={days} slots={slots} />
        {slots.length === 0 && <EmptyState icon={CalendarSearch} title="No rooms match these filters" text="Clear a filter to see more." />}
        <DayNav days={days.map(({ date, sessions }) => ({ date, short: sessions.flatMap((s) => s.slots).filter((s) => s.missing > 0).length }))} />
        {days.map(({ date, sessions }) => <DaySection key={date} date={date} sessions={sessions} canReplace={canReplace} onReplace={onReplace} onOpen={onOpen} />)}
      </div>
      {canReplace && <FacultyRail faculty={faculty} duties={duties} />}
    </div>
  )
}
