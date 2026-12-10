import { useNavigate } from 'react-router-dom'
import { Col, Row } from 'react-bootstrap'
import { BarChart3, BookOpen, CalendarClock, DoorOpen, LayoutGrid, Plane, Table2, TriangleAlert, Users } from 'lucide-react'
import WorkloadChart from '@/components/charts/WorkloadChart'
import Async from '@/components/ui/Async'
import EmptyState from '@/components/ui/EmptyState'
import Panel from '@/components/ui/Panel'
import Skeleton from '@/components/ui/Skeleton'
import { StatusBadge } from '@/components/ui/Badge'
import usePageTitle from '@/hooks/usePageTitle'
import DashboardHero from './dashboard/DashboardHero'
import QuickActions from './dashboard/QuickActions'
import UpcomingExams from './dashboard/UpcomingExams'
import StatCard from '@/components/ui/StatCard'
import useDashboardData from './dashboard/useDashboardData'
import VacancySummary from './dashboard/VacancySummary'
import { ROUTES, rosterFor } from '@/constants/routes'

const loading = (
  <Row xs={2} xl={4} className="g-3"><Col xs={12} xl={12}><Skeleton height={190} /></Col>{Array.from({ length: 8 }, (_, i) => <Col key={i}><Skeleton height={96} /></Col>)}</Row>
)

function stats(d) {
  const missing = d.vacancies.reduce((sum, v) => sum + v.missing, 0)
  return [
    ['Faculty', d.faculty, Users, 'accent', null, ROUTES.adminFaculty],
    ['Rooms', d.rooms, DoorOpen, 'info', null, ROUTES.adminRooms],
    ['Courses', d.courses, BookOpen, 'info', null, ROUTES.adminCourses],
    ['Exam sessions', d.sessions, CalendarClock, 'accent', `${d.slots} room slots`, ROUTES.adminSessions],
    ['Latest roster', d.latest ? `v${d.latest.versionNo}` : 'None', Table2, 'accent', d.latest ? <StatusBadge status={d.latest.status} /> : 'Not generated yet', ROUTES.adminRoster],
    ['Vacancies', missing, TriangleAlert, missing ? 'danger' : 'success', `${d.vacancies.length} slot(s) short`, ROUTES.adminRoster],
    ['Pending leave', d.pending, Plane, d.pending ? 'warning' : 'success', 'Awaiting review', ROUTES.adminLeave],
    ['Exam slots', d.slots, LayoutGrid, 'info', null, ROUTES.adminSessions],
  ]
}

export default function Dashboard() {
  const navigate = useNavigate()
  const state = useDashboardData()
  usePageTitle('Dashboard')
  return (
    <>
      <Async state={state} skeleton={loading}>
        {(d) => (
          <>
            <DashboardHero data={d} />
            <Row xs={2} xl={4} className="g-3 mb-4 reveal" data-tour="stats">
              {stats(d).map(([label, value, icon, tone, hint, to]) => <Col key={label}><StatCard label={label} value={value} icon={icon} tone={tone} hint={hint} onOpen={() => navigate(to)} /></Col>)}
            </Row>
            <UpcomingExams exams={d.upcoming} />
            <Row className="g-3 mb-4">
              <Col xl={8}>
                <Panel title={d.latest ? `Workload · version ${d.latest.versionNo}` : 'Workload'} icon={BarChart3} className="h-100" data-tour="workload">
                  {d.workload.length ? <WorkloadChart rows={d.workload} onSelect={(w) => navigate(rosterFor(d.latest.id, w.staffId))} /> : <EmptyState title="No workload yet" text="Generate a roster to see duties per person." />}
                </Panel>
              </Col>
              <Col xl={4}><VacancySummary vacancies={d.vacancies} latest={d.latest} /></Col>
            </Row>
            <QuickActions latest={d.latest} />
          </>
        )}
      </Async>
    </>
  )
}
