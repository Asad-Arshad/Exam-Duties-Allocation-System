import { useOutletContext } from 'react-router-dom'
import CoverageRing from './CoverageRing'

const greeting = () => {
  const hour = new Date().getHours()
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

function summary({ latest, vacancies, pending }) {
  if (!latest) return 'No roster yet. Generate a draft to allocate invigilators automatically.'
  const seats = vacancies.reduce((sum, v) => sum + v.missing, 0)
  const roster = `Roster version ${latest.versionNo} is ${latest.status === 'Draft' ? 'a draft' : 'published'}`
  const gaps = seats ? ` with ${seats} open seat${seats === 1 ? '' : 's'}` : ' and fully staffed'
  const leave = pending ? `${pending} leave request${pending === 1 ? '' : 's'} waiting for you.` : 'No leave waiting.'
  return `${roster}${gaps}. ${leave}`
}

export default function DashboardHero({ data }) {
  const { name } = useOutletContext()
  const assigned = data.workload.reduce((sum, w) => sum + w.duties, 0)
  const missing = data.vacancies.reduce((sum, v) => sum + v.missing, 0)

  return (
    <section className="hero-panel mb-4" data-tour="hero">
      <div className="min-w-0">
        <h1 className="hero-eyebrow">Dashboard</h1>
        <div className="hero-date">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
        <p className="hero-greeting">{greeting()}, <em>{name}</em>.</p>
        <p className="hero-summary">{summary(data)}</p>
      </div>
      {data.latest && <CoverageRing assigned={assigned} required={assigned + missing} />}
    </section>
  )
}
