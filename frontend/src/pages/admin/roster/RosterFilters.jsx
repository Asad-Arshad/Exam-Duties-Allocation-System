import { Col, Form, Row } from 'react-bootstrap'
import { X } from 'lucide-react'
import { labelOf } from '@/components/useLookups'
import { noFilter } from './scheduleGroups'
import { dmy } from '@/utils/time'

// Faculty / date / room filters plus removable chips for the active ones.
export default function RosterFilters({ filter, onChange, faculty, rooms }) {
  const set = (name, value) => onChange({ ...filter, [name]: value })
  const select = (name, label, options, all) => (
    <Form.Group as={Col} xs={12} sm={6} lg={3} controlId={`filter-${name}`}>
      <Form.Label className="small text-muted mb-1">{label}</Form.Label>
      <Form.Select value={filter[name]} onChange={(e) => set(name, e.target.value)}>
        <option value="">{all}</option>
        {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </Form.Select>
    </Form.Group>
  )
  const chips = [
    ['staffId', filter.staffId && labelOf(faculty, Number(filter.staffId))],
    ['date', filter.date && dmy(filter.date)],
    ['roomId', filter.roomId && labelOf(rooms, Number(filter.roomId))],
  ].filter(([, text]) => text)

  return (
    <>
      <Row className="g-2 mb-2" data-tour="roster-filters">
        {select('staffId', 'Faculty member', faculty, 'All faculty')}
        <Form.Group as={Col} xs={12} sm={6} lg={3} controlId="filter-date">
          <Form.Label className="small text-muted mb-1">Date</Form.Label>
          <Form.Control type="date" value={filter.date} onChange={(e) => set('date', e.target.value)} />
        </Form.Group>
        {select('roomId', 'Room', rooms, 'All rooms')}
      </Row>
      {chips.length > 0 && (
        <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
          {chips.map(([name, text]) => (
            <button key={name} type="button" className="filter-chip" title="Remove this filter" onClick={() => set(name, '')}>
              {text}<X size={13} aria-hidden />
            </button>
          ))}
          <button type="button" className="btn btn-link btn-sm p-0" onClick={() => onChange(noFilter)}>Clear</button>
        </div>
      )}
    </>
  )
}
