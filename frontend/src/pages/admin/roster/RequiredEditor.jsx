import { useState } from 'react'
import { Minus, Plus, Save } from 'lucide-react'
import { api } from '../../../api/client'
import { errorMessage } from '../../../api/errors'
import Button from '../../../components/ui/Button'
import { useToast } from '../../../components/ui/useToast'

const MIN = 1
const MAX = 100

// Stepper for how many invigilators a room slot needs; saves through the slots API (the same rules as Exam Sessions).
export default function RequiredEditor({ record, room, onSaved }) {
  const [value, setValue] = useState(record.required)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const toast = useToast()
  const set = (n) => { setValue(Math.min(MAX, Math.max(MIN, n))); setError('') }

  async function save() {
    setBusy(true)
    setError('')
    try {
      await api.put(`/slots/${record.id}`, { examSessionId: record.examSessionId, roomId: record.roomId, required: value })
      toast({ text: `${room} now needs ${value} invigilator${value === 1 ? '' : 's'}.` })
      onSaved(value)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="stepper" role="group" aria-label="Invigilators required">
        <button type="button" className="stepper-btn" onClick={() => set(value - 1)} disabled={value <= MIN || busy} aria-label="One fewer"><Minus size={16} /></button>
        <input type="number" min={MIN} max={MAX} value={value} onChange={(e) => set(Number(e.target.value) || MIN)} aria-label="Invigilators required" className="stepper-value figures" />
        <button type="button" className="stepper-btn" onClick={() => set(value + 1)} disabled={value >= MAX || busy} aria-label="One more"><Plus size={16} /></button>
        <Button size="sm" icon={Save} loading={busy} disabled={value === record.required} onClick={save} className="ms-auto">Save</Button>
      </div>
      {value !== record.required && <div className="stepper-hint">Currently {record.required}. Saving changes the room for future drafts.</div>}
      {error && <div className="text-danger small mt-2" role="alert">{error}</div>}
    </div>
  )
}
