import { Fragment } from 'react'
import { NavLink } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'

// The role's links, grouped under section labels; the pending-leave badge sits on the admin "Leave requests" link.
export default function NavLinks({ links, pending, onNavigate }) {
  return (
    <nav className="side-nav" aria-label="Main" data-tour="nav">
      {links.map(({ to, label, icon: Icon, section }) => (
        <Fragment key={to}>
          {section && <div className="side-section" aria-hidden>{section}</div>}
          <NavLink to={to} end className="side-link" onClick={onNavigate}>
            <Icon size={19} aria-hidden />
            <span className="side-label">{label}</span>
            {to === ROUTES.adminLeave && pending > 0 && <span className="side-badge" data-testid="pending-badge" aria-label={`${pending} pending`}>{pending}</span>}
          </NavLink>
        </Fragment>
      ))}
    </nav>
  )
}
