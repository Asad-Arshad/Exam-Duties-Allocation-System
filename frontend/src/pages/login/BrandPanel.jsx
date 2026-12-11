import Brand from '../../components/shell/Brand'
import AllocationBoard from './AllocationBoard'

// Left half on desktop (a compact header on smaller screens), in the navy of the app sidebar.
export default function BrandPanel() {
  return (
    <section className="brand-panel">
      <header className="enter"><Brand className="brand-top" tag="Exam Duties Allocation System" /></header>
      <p className="brand-tagline">Fair, conflict-free exam duties.</p>
      <div className="brand-body">
        <h2 className="brand-headline enter" style={{ '--d': '80ms' }}>Watch duties <em>allocate themselves.</em></h2>
        <p className="brand-lede enter" style={{ '--d': '150ms' }}>Every invigilator placed fairly: no clashes, no double rooms, done in seconds.</p>
        <AllocationBoard />
      </div>
      <footer className="brand-foot">© 2026 EDAS</footer>
    </section>
  )
}
