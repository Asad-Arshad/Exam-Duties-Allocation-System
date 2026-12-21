import { useState } from 'react'
import { Alert, Form } from 'react-bootstrap'
import { Save } from 'lucide-react'
import { errorMessage } from '@/api/errors'
import Button from './ui/Button'
import Drawer from './ui/Drawer'
import Field from './ui/Field'
import { meetsRequirements } from '@/pages/reset/passwordRules'

// Converts form strings to the types the API expects; empty optional fields become null.
function toBody(fields, values) {
  return Object.fromEntries(fields.map(({ name, type, numeric }) => {
    const value = values[name] ?? ''
    if (value === '') return [name, null]
    if (type === 'number' || numeric) return [name, Number(value)]
    if (type === 'time' && value.length === 5) return [name, `${value}:00`]
    return [name, value]
  }))
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Local dates as yyyy-MM-dd (toISOString would give the UTC day).
function isoDay(offset = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// The first problem with one field, in plain words, or ''. These checks mirror the API's rules so most mistakes
// are caught before saving; the API still checks everything and its message is shown if it refuses.
function problemWith(field, values, required, initial) {
  const value = String(values[field.name] ?? '').trim()
  if (!value) return required ? `${field.label} is required.` : ''
  if (field.maxLength && value.length > field.maxLength) return `${field.label} can be at most ${field.maxLength} characters.`
  if (field.type === 'email' && !EMAIL.test(value)) return 'Enter a valid email address, like name@example.com.'
  if (field.type === 'password' && !meetsRequirements(value)) return 'Use at least 10 characters with at least one letter and one number.'
  if (field.type === 'number') {
    const n = Number(value)
    if (!Number.isInteger(n)) return `${field.label} must be a whole number.`
    if (field.min != null && n < field.min) return `${field.label} must be at least ${field.min}.`
    if (field.max != null && n > field.max) return `${field.label} can be at most ${field.max}.`
  }
  // future: the date must be after today, unless it is the date the record already had.
  if (field.future && value !== initial?.[field.name] && value <= isoDay()) return `${field.label} must be after today.`
  if (field.after) {
    const other = values[field.after.name]
    if (other && value <= other) return `${field.label} must be after ${field.after.label.toLowerCase()}.`
  }
  return ''
}

// Create/edit form in a side drawer; fields are checked inline before saving, and again by the API.
export default function FormModal({ title, fields, initial, lookups, isNew, onSubmit, onClose }) {
  // The drawer is mounted fresh each time it opens, so "initial" is read only once.
  const [values, setValues] = useState(initial)
  const [touched, setTouched] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isRequired = (field) => field.required || (isNew && field.requiredOnCreate)
  const problem = (field) => problemWith(field, values, isRequired(field), initial)
  const shown = (field) => (touched ? problem(field) : '')

  async function submit(event) {
    event.preventDefault()
    setTouched(true)
    if (fields.some(problem)) return
    setBusy(true)
    setError('')
    try {
      await onSubmit(toBody(fields, values))
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  const input = (field) => {
    const props = {
      value: values[field.name] ?? '',
      onChange: (e) => setValues({ ...values, [field.name]: e.target.value }),
      isInvalid: Boolean(shown(field)),
      'aria-required': isRequired(field),
    }
    if (field.type !== 'select') {
      return <Form.Control type={field.type} placeholder={field.placeholder} min={field.future ? isoDay(1) : field.min} max={field.max} maxLength={field.maxLength} {...props} />
    }
    const options = field.options ?? lookups[field.name] ?? []
    return (
      <Form.Select {...props}>
        <option value="">{isRequired(field) ? 'Choose...' : 'None'}</option>
        {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </Form.Select>
    )
  }

  return (
    <Drawer title={title} onClose={onClose}>
      <Form onSubmit={submit} noValidate className="d-flex flex-column flex-grow-1">
        {error && <Alert variant="danger">{error}</Alert>}
        {fields.map((field) => (
          <Field key={field.name} id={`field-${field.name}`} label={field.label} error={shown(field)}>
            {input(field)}
          </Field>
        ))}
        <div className="d-flex gap-2 justify-content-end mt-auto pt-3 border-top">
          <Button variant="outline-secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy} icon={Save}>{busy ? 'Saving...' : 'Save'}</Button>
        </div>
      </Form>
    </Drawer>
  )
}
