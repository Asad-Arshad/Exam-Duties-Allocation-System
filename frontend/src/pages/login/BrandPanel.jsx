import { BellRing, History, ShieldCheck } from 'lucide-react'
import Brand from '../../components/shell/Brand'
import RosterPreview from './RosterPreview'

const features = [
  [ShieldCheck, 'Smart conflict-free allocation'],
  [BellRing, 'Instant live notifications'],
  [History, 'Versioned rosters with a full audit trail'],
]

// Left half on desktop (a compact header on smaller screens), styled like the app sidebar.
export default function BrandPanel() {
  return (
    <section className="brand-panel">
      <span className="brand-glow" aria-hidden />
      <header className="enter"><Brand className="brand-top" tag="Exam Duties Allocation System" /></header>
      <p className="brand-tagline">Fair, conflict-free exam duties.</p>
      <div className="brand-body">
        <h2 className="brand-headline enter" style={{ '--d': '80ms' }}>Fair, conflict-free exam duties, planned in seconds.</h2>
        <p className="brand-lede enter" style={{ '--d': '150ms' }}>Build the invigilation roster for a whole exam week, publish it, and keep every faculty member up to date.</p>
        <RosterPreview />
        <ul className="brand-features">
          {features.map(([Icon, label], i) => (
            <li key={label} className="enter" style={{ '--d': `${300 + i * 50}ms` }}>
              <span className="brand-feature-icon"><Icon size={16} aria-hidden /></span>{label}
            </li>
          ))}
        </ul>
      </div>
      <footer className="brand-foot">© 2026 EDAS</footer>
    </section>
  )
}
