import { ArrowRight, History } from 'lucide-react'
import useGet from '../../../api/useGet'
import Async from '../../../components/ui/Async'
import EmptyState from '../../../components/ui/EmptyState'

// The version's change history as a vertical timeline, newest first.
export default function AuditTimeline({ versionId }) {
  return (
    <Async state={useGet(`/rosters/${versionId}/audit`)} empty={<EmptyState icon={History} title="No changes recorded" text="Changes to this version will appear here." />}>
      {(entries) => (
        <ol className="timeline">
          {[...entries].reverse().map((a) => (
            <li key={a.id} className="timeline-item" data-testid="audit-entry">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                <span className="app-badge tone-accent">{a.action}</span>
                <span className="small text-muted">{new Date(a.at).toLocaleString()} · by {a.actor}</span>
              </div>
              {(a.oldStaff || a.newStaff) && (
                <div className="d-flex flex-wrap align-items-center gap-2 mt-1">
                  <span>{a.oldStaff ?? '-'}</span><ArrowRight size={14} aria-label="replaced by" /><strong>{a.newStaff ?? '-'}</strong>
                </div>
              )}
              {a.slotId && <div className="small text-muted">Slot {a.slotId}</div>}
            </li>
          ))}
        </ol>
      )}
    </Async>
  )
}
