import { Offcanvas } from 'react-bootstrap'
import Brand from './Brand'
import NavLinks from './NavLinks'
import OnboardingCard from './OnboardingCard'

// Desktop: a slim icon rail that opens over the page while hovered or focused (pure CSS), so content never shifts.
export function Sidebar({ links, pending }) {
  return (
    <div className="sidebar-rail">
      <aside className="sidebar">
        <Brand />
        <NavLinks links={links} pending={pending} />
        <OnboardingCard links={links} />
      </aside>
    </div>
  )
}

export function MobileNav({ links, pending, show, onClose }) {
  return (
    <Offcanvas show={show} onHide={onClose} className="mobile-nav" aria-label="Navigation">
      <Offcanvas.Header closeButton closeVariant="white"><Brand /></Offcanvas.Header>
      <NavLinks links={links} pending={pending} onNavigate={onClose} />
    </Offcanvas>
  )
}
