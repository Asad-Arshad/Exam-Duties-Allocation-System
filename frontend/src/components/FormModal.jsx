import { useState } from 'react'
import { Alert, Form } from 'react-bootstrap'
import { Save } from 'lucide-react'
import { errorMessage } from '../api/errors'
import Button from './ui/Button'
import Drawer from './ui/Drawer'
import Field from './ui/Field'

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

// Create/edit form in a side drawer; required fields are checked inline, everything else by the API.
export default function FormModal({ title, fields, initial, lookups, isNew, onSubmit, onClose }) {
  // The drawer is mounted fresh each time it opens, so "initial" is read only once.
  const [values, setValues] = useState(initial)
  const [touched, setTouched] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isRequired = (field) => field.required || (isNew && field.requiredOnCreate)
  const missing = (field) => touched && isRequired(field) && !values[field.name]

  async function submit(event) {
    event.preventDefault()
    setTouched(true)
    if (fields.some((f) => isRequired(f) && !values[f.name])) return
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
      isInvalid: missing(field),
      'aria-required': isRequired(field),
    }
    if (field.type !== 'select') return <Form.Control type={field.type} placeholder={field.placeholder} {...props} />
    const options = field.options ?? lookups[field.name] ?? []
    return (
      <Form.Select {...props}>
        <option value="">Choose...</option>
        {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </Form.Select>
    )
  }

  return (
    <Drawer title={title} onClose={onClose}>
      <Form onSubmit={submit} noValidate className="d-flex flex-column flex-grow-1">
        {error && <Alert variant="danger">{error}</Alert>}
        {fields.map((field) => (
          <Field key={field.name} id={`field-${field.name}`} label={field.label} error={missing(field) && `${field.label} is required.`}>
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
