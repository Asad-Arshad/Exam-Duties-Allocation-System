import { useOutletContext } from 'react-router-dom'
import { ButtonGroup, Col, Row } from 'react-bootstrap'
import { BellRing, CalendarPlus, ClipboardCheck, Clock, DoorOpen, Hourglass, Printer } from 'lucide-react'
import useGet from '@/api/useGet'
import Async from '@/components/ui/Async'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import PageHeader from '@/components/ui/PageHeader'
import PrintHeading from '@/components/ui/PrintHeading'
import useStoredState from '@/hooks/useStoredState'
import { useHubEvent } from '@/realtime/useRealtime'
import StatCard from '@/components/ui/StatCard'
import { useToast } from '@/components/ui/useToast'
import NextDutyHero from './duties/NextDutyHero'
import { downloadIcs } from './duties/ics'
import { endOf, groupByDate, hoursOf, longDate, relativeDay, startOf, timeRange } from './duties/dutyTime'
import { STORAGE_KEYS } from '@/constants/storageKeys'

function DutyList({ duties, tab }) {
  if (duties.length === 0) return <EmptyState icon={ClipboardCheck} title={`No ${tab} duties`} />
  return groupByDate(duties).map(([date, list]) => (
    <section key={date} className="mb-4">
      <h3 className="schedule-date">{longDate(date)}<span className="small text-muted fw-normal ms-auto">{relativeDay(date)}</span></h3>
      <div className="slot-grid reveal">
        {list.map((d) => (
          <article key={d.assignmentId} className="slot-card" data-testid="duty-card">
            <div className="slot-code">{d.courseCode}</div>
            <div className="small text-muted mb-2">{d.courseName}</div>
            <div className="d-flex flex-wrap gap-3 small">
              <span className="d-inline-flex align-items-center gap-1"><Clock size={14} aria-hidden />{timeRange(d)}</span>
              <span className="d-inline-flex align-items-center gap-1"><DoorOpen size={14} aria-hidden />{d.room}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  ))
}

// A faculty member's duties from the latest published roster; reloads live when an admin changes them (the toast comes from LiveNotifications).
export default function MyDuties() {
  const state = useGet('/my-duties')
  const [tab, setTab] = useStoredState(STORAGE_KEYS.dutiesTab, 'upcoming')
  useHubEvent('DutiesRevised', state.reload)
  const { name } = useOutletContext() ?? {}
  const toast = useToast()
  const upcomingDuties = (state.data ?? []).filter((d) => endOf(d) >= new Date())

  const addToCalendar = () => {
    downloadIcs(upcomingDuties)
    toast({ text: `${upcomingDuties.length} upcoming ${upcomingDuties.length === 1 ? 'duty' : 'duties'} saved as my-duties.ics. Open it to add them to your calendar.` })
  }

  return (
    <>
      <PageHeader title="My Duties" subtitle="Your invigilation duties from the latest published roster.">
        {upcomingDuties.length > 0 && <Button variant="outline-secondary" icon={CalendarPlus} onClick={addToCalendar}>Add to calendar</Button>}
        {state.data?.length > 0 && <Button variant="outline-secondary" icon={Printer} onClick={() => window.print()}>Print</Button>}
      </PageHeader>
      <PrintHeading detail={`${name} · ${tab === 'upcoming' ? 'Upcoming' : 'Past'} duties`} />
      <p className="callout tone-info small mb-4 no-print"><BellRing size={16} aria-hidden />You will receive an email 45 and 30 minutes before each duty.</p>
      <Async state={state} empty={<EmptyState icon={ClipboardCheck} title="No published duties yet" text="When the roster is published, your duties appear here." />}>
        {(duties) => {
          const now = new Date()
          const sorted = [...duties].sort((a, b) => startOf(a) - startOf(b))
          const upcoming = sorted.filter((d) => endOf(d) >= now)
          const past = sorted.filter((d) => endOf(d) < now).reverse()
          const hours = duties.reduce((sum, d) => sum + hoursOf(d), 0)
          return (
            <>
              {upcoming[0] && <NextDutyHero duty={upcoming[0]} />}
              <Row xs={1} sm={3} className="g-3 mb-4" data-tour="duty-stats">
                <Col><StatCard label="Total duties" value={duties.length} icon={ClipboardCheck} /></Col>
                <Col><StatCard label="Total hours" value={Math.round(hours * 10) / 10} icon={Hourglass} tone="info" /></Col>
                <Col><StatCard label="Upcoming" value={upcoming.length} icon={Clock} tone="success" /></Col>
              </Row>
              <ButtonGroup aria-label="Which duties" className="mb-3" data-tour="duty-toggle">
                {['upcoming', 'past'].map((name) => (
                  <Button key={name} size="sm" variant={tab === name ? 'primary' : 'outline-secondary'} aria-pressed={tab === name} onClick={() => setTab(name)}>
                    {name === 'upcoming' ? `Upcoming (${upcoming.length})` : `Past (${past.length})`}
                  </Button>
                ))}
              </ButtonGroup>
              <DutyList duties={tab === 'upcoming' ? upcoming : past} tab={tab} />
            </>
          )
        }}
      </Async>
    </>
  )
}
