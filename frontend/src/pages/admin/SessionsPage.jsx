import { useEffect, useRef, useState } from 'react'
import { Card, Form } from 'react-bootstrap'
import { CalendarSearch, DoorOpen } from 'lucide-react'
import CrudPage from '@/components/CrudPage'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import useLookups, { labelOf } from '@/components/useLookups'
import { clockRange, dmy } from '@/utils/time'

const timeRange = (item) => clockRange(item.startTime, item.endTime)

// Today's local date as yyyy-MM-dd. toISOString() would give the UTC date, which in Pakistan is still yesterday before 5 AM.
function localDate(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// Which sessions to list; the API filters by ?from= and ?to= (both inclusive, yyyy-MM-dd).
const WHEN = {
  upcoming: { label: 'Upcoming', query: () => ({ from: localDate(new Date()) }) },
  past: { label: 'Past', query: () => { const day = new Date(); day.setDate(day.getDate() - 1); return { to: localDate(day) } } },
  all: { label: 'All', query: () => ({}) },
}

const sessionFields = [
  { name: 'courseId', label: 'Course', type: 'select', numeric: true, required: true, source: { url: '/courses', label: (c) => `${c.code} - ${c.title}` } },
  { name: 'date', label: 'Date', type: 'date', required: true, future: true },
  { name: 'startTime', label: 'Start time', type: 'time', required: true },
  { name: 'endTime', label: 'End time', type: 'time', required: true, after: { name: 'startTime', label: 'Start time' } },
]
const courseLookup = sessionFields.filter((f) => f.name === 'courseId')
const sessionColumns = [
  { label: 'Course', render: (s, lookups) => labelOf(lookups.courseId, s.courseId) },
  { label: 'Date', render: (s) => dmy(s.date), sortValue: (s) => s.date },
  { label: 'Time', render: timeRange },
]

const slotFields = [
  { name: 'roomId', label: 'Room', type: 'select', numeric: true, required: true, source: { url: '/rooms', label: (r) => r.name } },
  { name: 'required', label: 'Invigilators required', type: 'number', required: true, min: 1, max: 100 },
]
const slotColumns = [
  { label: 'Room', render: (s, lookups) => labelOf(lookups.roomId, s.roomId) },
  { key: 'required', label: 'Invigilators required' },
]

// An exam session is one paper at a date and time; its slots are the rooms it uses and how many invigilators each needs.
export default function SessionsPage() {
  const [selected, setSelected] = useState(null)
  const [when, setWhen] = useState('upcoming')
  const { courseId: courses } = useLookups(courseLookup)
  const panelRef = useRef(null)

  // The rooms panel opens below the sessions table, often off screen, so bring it into view when a session is picked.
  useEffect(() => {
    if (selected) panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [selected])

  const roomsButton = (session) => (
    <Button size="sm" variant={selected?.id === session.id ? 'primary' : 'outline-secondary'} className="me-1" icon={DoorOpen}
      aria-pressed={selected?.id === session.id} data-tour="rooms-button" onClick={() => setSelected(session)}>
      Rooms
    </Button>
  )

  const whenFilter = (
    <Form.Group controlId="filter-when" style={{ minWidth: 180 }}>
      <Form.Label className="small text-muted mb-1">Show sessions</Form.Label>
      <Form.Select value={when} onChange={(e) => setWhen(e.target.value)}>
        {Object.entries(WHEN).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
      </Form.Select>
    </Form.Group>
  )
  const empty = when === 'all' ? undefined
    : <EmptyState icon={CalendarSearch} title={`No ${WHEN[when].label.toLowerCase()} sessions`} text='Choose "All" to see every session.' />

  return (
    <>
      <CrudPage title="Exam Sessions" subtitle="Each session is one paper at a date and time. Open Rooms to set its slots." singular="Session"
        endpoint="/sessions" query={WHEN[when].query()} toolbar={whenFilter} empty={empty}
        fields={sessionFields} columns={sessionColumns} actions={roomsButton}
        deleteNote="The session disappears from the list, from every roster and from My Duties, and no reminders are sent for it. If a roster already used it, it is kept in the database (marked deleted) so the history stays valid."
        onDeleted={(session) => selected?.id === session.id && setSelected(null)} />
      {selected && (
        <Card body className="mt-4" ref={panelRef} style={{ scrollMarginTop: 16 }}>
          <CrudPage
            key={selected.id}
            heading={false}
            title={`Rooms for ${labelOf(courses, selected.courseId)} (${dmy(selected.date)}, ${timeRange(selected)})`}
            singular="Room slot"
            endpoint="/slots"
            query={{ sessionId: selected.id }}
            fixed={{ examSessionId: selected.id }}
            fields={slotFields}
            columns={slotColumns}
          />
        </Card>
      )}
    </>
  )
}
