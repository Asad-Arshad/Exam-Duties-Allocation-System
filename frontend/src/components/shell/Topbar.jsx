import { CircleHelp, LogOut, Menu, Moon, Search, Sun } from 'lucide-react'
import { useRealtime } from '../../realtime/useRealtime'
import { useTour } from '../../tour/useTour'
import Avatar from '../ui/Avatar'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import NotificationBell from './NotificationBell'

const liveLabels = { connected: 'Live updates on', connecting: 'Connecting to live updates', reconnecting: 'Reconnecting to live updates', disconnected: 'Live updates offline' }

export default function Topbar({ title, user, name, theme, onToggleTheme, onSearch, onMenu, onLogout }) {
  const { status } = useRealtime()
  const tour = useTour()

  return (
    <header className="topbar">
      <Button variant="ghost" className="btn-icon d-lg-none" aria-label="Open navigation" onClick={onMenu} icon={Menu} data-tour="menu" />
      <div className="topbar-title me-auto"><span className="text-muted fw-normal d-none d-sm-inline">EDAS / </span>{title}</div>
      <button type="button" className="topbar-search" onClick={onSearch} aria-label="Search pages and actions (Ctrl+K)" data-tour="search-all">
        <Search size={15} aria-hidden /><span className="d-none d-md-inline">Search</span><kbd className="d-none d-md-inline">Ctrl K</kbd>
      </button>
      <span className="d-inline-flex align-items-center gap-2 small text-muted" title={liveLabels[status]} role="status" aria-label={liveLabels[status]} data-tour="live">
        <span className={`live-dot ${status}`} aria-hidden /><span className="d-none d-md-inline">Live</span>
      </span>
      {tour.available && <Button variant="ghost" className="btn-icon help-btn hide-xs" onClick={() => tour.start()} aria-label="Show tips for this page" title="Show tips for this page" icon={CircleHelp} data-tour="help" />}
      <Button variant="ghost" className="btn-icon hide-xs" data-tour="theme" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        icon={theme === 'dark' ? Sun : Moon} />
      <NotificationBell />
      <div className="user-chip" data-tour="user">
        <Avatar name={name} size={34} />
        <div className="user-chip-text">
          <div className="user-chip-name">{name}</div>
          <div className="small text-muted">Signed in as <Badge tone={user.role === 'Admin' ? 'accent' : 'info'}>{user.role}</Badge></div>
        </div>
        <Button variant="ghost" className="btn-icon" onClick={onLogout} aria-label="Logout" title="Logout" icon={LogOut} />
      </div>
    </header>
  )
}
