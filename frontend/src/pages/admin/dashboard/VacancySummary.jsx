import { CheckCircle2, TriangleAlert } from 'lucide-react'
import EmptyState from '@/components/ui/EmptyState'
import Panel from '@/components/ui/Panel'
import { clockRange, dmy } from '@/utils/time'

export default function VacancySummary({ vacancies, latest }) {
  return (
    <Panel title="Vacancies" icon={TriangleAlert} className="h-100" data-tour="vacancies">
      {!latest && <EmptyState title="No roster yet" text="Generate a draft to see vacancies." />}
      {latest && vacancies.length === 0 && <EmptyState icon={CheckCircle2} title="Fully staffed" text="Every room has all the invigilators it needs." />}
      <ul className="list-unstyled d-grid gap-2 mb-0">
        {vacancies.map((v) => (
          <li key={v.slotId} className="vacancy-item">
            <div className="min-w-0">
              <div className="fw-semibold">{v.courseCode} · {v.room}</div>
              <div className="small text-muted">{dmy(v.date)} · {clockRange(v.startTime, v.endTime)}</div>
            </div>
            <span className="app-badge tone-danger">{v.missing} missing</span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
