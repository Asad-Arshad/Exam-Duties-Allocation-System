import { useEffect, useState } from 'react'
import { api } from '../../../api/client'
import { useToast } from '../../../components/ui/useToast'

// Roster actions: each shows its result summary in the page banner, toasts briefly, selects the new version and reloads.
// Errors are rethrown so the confirm dialog that started the action shows them inline.
export default function useRosterActions({ current, reload, select, closeDialog }) {
  const toast = useToast()
  const [message, setMessage] = useState(null)
  const [revision, setRevision] = useState(0)
  const [stamped, setStamped] = useState(null)

  // The "Published" stamp animation shows for a moment after each publish.
  useEffect(() => {
    if (!stamped) return
    const timer = setTimeout(() => setStamped(null), 1900)
    return () => clearTimeout(timer)
  }, [stamped])

  const done = ({ text, variant = 'success', toastText, versionId }) => {
    setMessage({ text, variant })
    toast({ tone: variant === 'warning' ? 'warning' : 'success', text: toastText })
    select(versionId)
    closeDialog()
    reload()
    setRevision((r) => r + 1)
  }

  async function generate() {
    const { data } = await api.post('/rosters/generate')
    const vacancies = `${data.vacancyCount} ${data.vacancyCount === 1 ? 'vacancy' : 'vacancies'}`
    done({ text: `Draft generated: ${data.assignedCount} duties assigned, ${vacancies} (${data.elapsedMs} ms).`, toastText: 'New draft ready.', versionId: data.draftId })
  }

  async function publish() {
    const { data } = await api.post(`/rosters/${current.id}/publish`)
    const warning = data.vacancyWarning ? ` Warning: ${data.vacancyWarning} slot(s) still have vacancies.` : ''
    setStamped(data.rosterVersionId)
    done({ text: `Published as version ${data.versionNo}.${warning}`, variant: warning ? 'warning' : 'success', toastText: 'Roster published to faculty.', versionId: data.rosterVersionId })
  }

  const replaced = (result) => done({
    text: result.rosterVersionId === current.id
      ? 'Invigilator replaced in the draft.'
      : `Published roster changed: version ${result.versionNo} created and affected faculty notified.`,
    toastText: 'Replacement saved.',
    versionId: result.rosterVersionId,
  })

  return { message, setMessage, revision, stamped, generate, publish, replaced }
}
