import { useState } from 'react'
import { Form } from 'react-bootstrap'
import CrudPage from '@/components/CrudPage'
import useLookups, { labelOf } from '@/components/useLookups'
import { clock, dmy } from '@/utils/time'

const facultySource = { url: '/staff', where: (s) => s.role === 'Faculty', label: (s) => s.name }

const fields = [
  { name: 'staffId', label: 'Faculty member', type: 'select', numeric: true, required: true, source: facultySource },
  { name: 'date', label: 'Date', type: 'date', required: true },
  { name: 'startTime', label: 'From', type: 'time', required: true },
  { name: 'endTime', label: 'To', type: 'time', required: true, after: { name: 'startTime', label: 'From' } },
]
const columns = [
  { label: 'Faculty member', render: (u, lookups) => labelOf(lookups.staffId, u.staffId) },
  { label: 'Date', render: (u) => dmy(u.date), sortValue: (u) => u.date },
  { label: 'From', render: (u) => clock(u.startTime) },
  { label: 'To', render: (u) => clock(u.endTime) },
]
const filterFields = [{ name: 'staffId', source: facultySource }]

// Times when a faculty member cannot invigilate. A whole day is 00:00 to 23:59.
export default function UnavailabilityPage() {
  const [staffId, setStaffId] = useState('')
  const { staffId: faculty = [] } = useLookups(filterFields)

  const filter = (
    <Form.Group controlId="filter-staff" style={{ minWidth: 220 }} data-tour="filter">
      <Form.Label className="small text-muted mb-1">Show unavailability for</Form.Label>
      <Form.Select value={staffId} onChange={(e) => setStaffId(e.target.value)}>
        <option value="">All faculty</option>
        {faculty.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </Form.Select>
    </Form.Group>
  )

  return (
    <CrudPage title="Unavailability" subtitle="Times when a faculty member cannot invigilate. A whole day is 00:00 to 23:59."
      singular="Unavailability" endpoint="/unavailabilities" query={{ staffId }} fields={fields} columns={columns} toolbar={filter} />
  )
}
