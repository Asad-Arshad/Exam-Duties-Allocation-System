import { GraduationCap } from 'lucide-react'

export const BrandMark = () => <span className="brand-mark"><GraduationCap size={20} aria-hidden /></span>

export default function Brand({ tag = 'Exam duties', className = 'sidebar-brand' }) {
  return (
    <div className={className}>
      <BrandMark />
      <span className="brand-text"><span className="brand-word">EDAS</span><span className="brand-tag">{tag}</span></span>
    </div>
  )
}
