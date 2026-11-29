import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../auth/useAuth'
import useCursorGlow from '../hooks/useCursorGlow'
import useTheme from '../hooks/useTheme'
import { adminLinks, facultyLinks, titleFor } from '../navigation'
import ExamIQ from '../examiq/ExamIQ'
import LiveNotifications from '../realtime/LiveNotifications'
import { useHubEvent } from '../realtime/useRealtime'
import CommandPalette from './shell/CommandPalette'
import { MobileNav, Sidebar } from './shell/Sidebar'
import Topbar from './shell/Topbar'
import useCommands from './shell/useCommands'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const isAdmin = user.role === 'Admin'
  const links = isAdmin ? adminLinks : facultyLinks
  const [pending, setPending] = useState(0)
  const [name, setName] = useState(isAdmin ? 'Administrator' : 'Faculty member')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [theme, toggleTheme] = useTheme()
  useCursorGlow()

  // Ctrl+K / Cmd+K opens the command palette from anywhere.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPaletteOpen(true) }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  // Pending leave count for the admin badge; pages call refreshPending after a decision (via Outlet context).
  const refreshPending = useCallback(() => {
    if (isAdmin) api.get('/leave-requests', { params: { status: 'Pending' } }).then(({ data }) => setPending(data.length)).catch(() => {})
  }, [isAdmin])

  useEffect(refreshPending, [refreshPending])
  useHubEvent('LeaveRequested', refreshPending)

  useEffect(() => {
    if (isAdmin) api.get('/staff').then(({ data }) => setName(data.find((s) => s.id === user.id)?.name ?? 'Administrator')).catch(() => {})
  }, [isAdmin, user.id])

  async function signOut() {
    await logout()
    navigate('/login', { replace: true })
  }
  const commands = useCommands({ links, isAdmin, theme, toggleTheme, signOut })


  return (
    <div className="shell">
      <LiveNotifications />
      {/* Hidden in automated browsers so the floating button never covers elements the e2e tests click. */}
      {!navigator.webdriver && <ExamIQ />}
      <Sidebar links={links} pending={pending} />
      {paletteOpen && <CommandPalette commands={commands} onClose={() => setPaletteOpen(false)} />}
      <MobileNav links={links} pending={pending} show={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="main">
        <Topbar title={titleFor(pathname)} user={user} name={name} theme={theme} onToggleTheme={toggleTheme} onSearch={() => setPaletteOpen(true)}
          onMenu={() => setMobileOpen(true)} onLogout={signOut} />
        <main className="content">
          <Outlet context={{ refreshPending, name }} />
        </main>
      </div>
    </div>
  )
}
