import { GraduationCap, Scale, ShieldCheck, Zap } from 'lucide-react'
import usePointerVars from '../../hooks/usePointerVars'
import AllocationBoard from './AllocationBoard'
import RotatingWord from './RotatingWord'

const features = [
  [Zap, 'Allocates in seconds'],
  [Scale, 'Fair workloads'],
  [ShieldCheck, 'No clashes'],
]

// Left half of the login page: calm background, a headline and one interactive board that tilts with the pointer.
export default function BrandPanel() {
  const ref = usePointerVars()
  return (
    <section className="login-brand" ref={ref}>
      <span className="aurora a1" aria-hidden />
      <span className="aurora a2" aria-hidden />
      <span className="brand-spotlight" aria-hidden />
      <div className="d-flex align-items-center gap-2 login-reveal">
        <span className="brand-mark"><GraduationCap size={20} aria-hidden /></span>
        <span><span className="brand-word">EDAS</span><span className="brand-tag">Exam duties</span></span>
      </div>
      <div className="login-hero">
        <h2 className="login-headline login-reveal">Every exam hall,<br /><RotatingWord words={['covered.', 'staffed.', 'on time.']} /></h2>
        <p className="login-brand-muted login-lede login-reveal">Invigilation planned fairly in seconds, with everyone kept in the loop.</p>
        <AllocationBoard />
        <ul className="login-features login-reveal">
          {features.map(([Icon, label]) => <li key={label}><Icon size={16} aria-hidden />{label}</li>)}
        </ul>
      </div>
      <div className="login-brand-muted small login-reveal">© EDAS · Exam Duties Allocation System</div>
    </section>
  )
}
