import { GraduationCap } from 'lucide-react'

export default function Brand() {
  return (
    <div className="sidebar-brand">
      <span className="brand-mark"><GraduationCap size={20} aria-hidden /></span>
      <span className="brand-text"><span className="brand-word">EDAS</span><span className="brand-tag">Exam duties</span></span>
    </div>
  )
}
