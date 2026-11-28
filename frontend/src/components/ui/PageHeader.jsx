import { useLocation } from 'react-router-dom'
import usePageTitle from '../../hooks/usePageTitle'
import { adminLinks, facultyLinks } from '../../navigation'

export default function PageHeader({ title, subtitle, children }) {
  usePageTitle(title)
  const { pathname } = useLocation()
  const Icon = [...adminLinks, ...facultyLinks].find((l) => l.to === pathname)?.icon
  return (
    <div className="page-header">
      {Icon && <span className="page-icon" aria-hidden><Icon size={24} /></span>}
      <div className="min-w-0" data-tour="page-title">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="page-actions" data-tour="page-actions">{children}</div>}
    </div>
  )
}
