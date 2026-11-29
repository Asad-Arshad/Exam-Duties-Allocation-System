import { GraduationCap } from 'lucide-react'
import usePointerVars from '../../hooks/usePointerVars'
import ActivityTicker from './ActivityTicker'
import AllocationBoard from './AllocationBoard'
import RotatingWord from './RotatingWord'

// Drifting light particles; positions are fixed so the panel looks the same on every visit.
const particles = Array.from({ length: 16 }, (_, i) => ({ x: (i * 37 + 11) % 100, delay: (i * 1.3) % 9, size: 2 + (i % 3), dur: 9 + (i % 5) * 2 }))

// Left half of the login page: a spotlight and a tilting board follow the pointer; headline with a cycling word.
export default function BrandPanel() {
  const ref = usePointerVars()
  return (
    <section className="login-brand" ref={ref}>
      <span className="aurora a1" aria-hidden />
      <span className="aurora a2" aria-hidden />
      <span className="aurora a3" aria-hidden />
      <span className="brand-spotlight" aria-hidden />
      <span className="particles" aria-hidden>
        {particles.map((p, i) => <i key={i} style={{ left: `${p.x}%`, width: p.size, height: p.size, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s` }} />)}
      </span>
      <div className="d-flex align-items-center gap-2 login-reveal">
        <span className="brand-mark"><GraduationCap size={20} aria-hidden /></span>
        <span><span className="brand-word">EDAS</span><span className="brand-tag">Exam duties</span></span>
      </div>
      <div className="login-hero">
        <p className="login-kicker login-reveal">Exam Duties Allocation System</p>
        <h2 className="login-headline login-reveal">Every exam hall,<br /><RotatingWord words={['covered.', 'staffed.', 'on time.']} /></h2>
        <p className="login-brand-muted login-lede login-reveal">Plan invigilation for a whole exam week in seconds: fair workloads, no clashes, and everyone informed the moment anything changes.</p>
        <div className="login-showcase">
          <AllocationBoard />
          <ActivityTicker />
        </div>
      </div>
      <div className="login-brand-muted small login-reveal">© EDAS · Built for exam offices</div>
    </section>
  )
}
