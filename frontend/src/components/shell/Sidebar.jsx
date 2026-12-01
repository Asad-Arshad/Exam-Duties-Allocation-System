import { Offcanvas } from 'react-bootstrap'
import Brand from './Brand'
import NavLinks from './NavLinks'
import OnboardingCard from './OnboardingCard'
import SidebarAccount from './SidebarAccount'

// Desktop: a slim icon rail that opens on hover or focus (pure CSS); the rail widens too, so the page moves aside instead of being covered.
export function Sidebar({ links, pending, account }) {
  return (
    <div className="sidebar-rail">
      <aside className="sidebar">
        <Brand />
        <NavLinks links={links} pending={pending} />
        <OnboardingCard links={links} />
        <SidebarAccount {...account} />
      </aside>
    </div>
  )
}

export function MobileNav({ links, pending, show, onClose, account }) {
  return (
    <Offcanvas show={show} onHide={onClose} className="mobile-nav" aria-label="Navigation">
      <Offcanvas.Header closeButton closeVariant="white"><Brand /></Offcanvas.Header>
      <NavLinks links={links} pending={pending} onNavigate={onClose} />
      <SidebarAccount {...account} />
    </Offcanvas>
  )
}
