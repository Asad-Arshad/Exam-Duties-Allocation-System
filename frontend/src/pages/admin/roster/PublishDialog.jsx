import { CheckCircle2, TriangleAlert } from 'lucide-react'
import useGet from '../../../api/useGet'
import ConfirmDialog from '../../../components/ui/ConfirmDialog'
import Skeleton from '../../../components/ui/Skeleton'

// Confirms publishing and shows up front how many slots would go out short of invigilators.
export default function PublishDialog({ version, onConfirm, onClose }) {
  const { data: vacancies, error } = useGet(`/rosters/${version.id}/vacancies`)
  const missing = vacancies?.reduce((sum, v) => sum + v.missing, 0)

  return (
    <ConfirmDialog title={`Publish version ${version.versionNo}?`} confirmLabel="Publish" variant="success" onConfirm={onConfirm} onClose={onClose}>
      <p>Faculty will be able to see this roster and their duties.</p>
      {error && <div className="callout tone-danger">{error}</div>}
      {!vacancies && !error && <Skeleton height={48} />}
      {vacancies?.length === 0 && <div className="callout tone-success"><CheckCircle2 size={18} aria-hidden />Every room has all the invigilators it needs.</div>}
      {vacancies?.length > 0 && (
        <div className="callout tone-warning">
          <TriangleAlert size={18} aria-hidden className="flex-shrink-0" />
          <span>{vacancies.length} slot(s) are still short by {missing} invigilator(s). You can publish now and fill them later.</span>
        </div>
      )}
    </ConfirmDialog>
  )
}
