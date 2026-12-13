import { useState } from 'react'
import { ButtonGroup } from 'react-bootstrap'
import { LayoutGrid, Rows3 } from 'lucide-react'
import Button from '@/components/ui/Button'
import useLookups from '@/components/useLookups'
import useStoredState from '@/hooks/useStoredState'
import ReplaceModal from './ReplaceModal'
import RoomDrawer from './RoomDrawer'
import RosterFilters from './RosterFilters'
import RosterTable from './RosterTable'
import ScheduleView from './ScheduleView'
import { noFilter } from './scheduleGroups'
import { STORAGE_KEYS } from '@/constants/storageKeys'

const filterSources = [
  { name: 'staffId', source: { url: '/staff', where: (s) => s.role === 'Faculty', label: (s) => s.name } },
  { name: 'roomId', source: { url: '/rooms', label: (r) => r.name } },
]

// The Roster tab: shared filters, a Schedule/Table toggle (remembered), the room side panel and the replace flow.
export default function RosterView({ versionId, canReplace, onChanged, onGenerate, initialStaffId }) {
  const [filter, setFilter] = useState({ ...noFilter, staffId: initialStaffId })
  const [view, setView] = useStoredState(STORAGE_KEYS.rosterView, 'schedule')
  const [replacing, setReplacing] = useState(null)
  const [openSlot, setOpenSlot] = useState(null)
  const { staffId: faculty = [], roomId: rooms = [] } = useLookups(filterSources)
  const replace = (row, staffId) => setReplacing({ row, staffId })
  const toggle = (name, label, icon) => (
    <Button size="sm" variant={view === name ? 'primary' : 'outline-secondary'} aria-pressed={view === name} icon={icon} onClick={() => setView(name)}>{label}</Button>
  )

  return (
    <>
      <div className="d-flex flex-wrap gap-2 align-items-start no-print">
        <div className="flex-grow-1"><RosterFilters filter={filter} onChange={setFilter} faculty={faculty} rooms={rooms} /></div>
        <ButtonGroup aria-label="Roster layout" className="mb-3" data-tour="view-toggle">
          {toggle('schedule', 'Schedule view', LayoutGrid)}
          {toggle('table', 'Table view', Rows3)}
        </ButtonGroup>
      </div>
      {view === 'schedule'
        ? <ScheduleView versionId={versionId} filter={filter} faculty={faculty} rooms={rooms} canReplace={canReplace} onReplace={replace} onOpen={setOpenSlot} />
        : <RosterTable versionId={versionId} filter={filter} canReplace={canReplace} onReplace={replace} />}
      {openSlot && (
        <RoomDrawer slot={openSlot} canReplace={canReplace} onClose={() => setOpenSlot(null)}
          onReplace={(row) => { setOpenSlot(null); replace(row) }} onGenerate={() => { setOpenSlot(null); onGenerate() }} />
      )}
      {replacing && (
        <ReplaceModal versionId={versionId} row={replacing.row} initialStaffId={replacing.staffId} faculty={faculty}
          onClose={() => setReplacing(null)} onDone={(result) => { setReplacing(null); onChanged(result) }} />
      )}
    </>
  )
}
