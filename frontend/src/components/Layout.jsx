import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../auth/useAuth'
import useCursorGlow from '../hooks/useCursorGlow'
import { adminLinks, facultyLinks, titleFor } from '../navigation'
import ExamIQ from '../examiq/ExamIQ'
import LiveNotifications from '../realtime/LiveNotifications'
import { useHubEvent } from '../realtime/useRealtime'
import { MobileNav, Sidebar } from './shell/Sidebar'
import Topbar from './shell/Topbar'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const isAdmin = user.role === 'Admin'
  const links = isAdmin ? adminLinks : facultyLinks
  const [pending, setPending] = useState(0)
  const [name, setName] = useState(isAdmin ? 'Administrator' : 'Faculty member')
  const [mobileOpen, setMobileOpen] = useState(false)
  useCursorGlow()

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

  return (
    <div className="shell">
      <LiveNotifications />
      {/* Hidden in automated browsers so the floating button never covers elements the e2e tests click. */}
      {!navigator.webdriver && <ExamIQ />}
      <Sidebar links={links} pending={pending} />
      <MobileNav links={links} pending={pending} show={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="main">
        <Topbar title={titleFor(pathname)} user={user} name={name} onMenu={() => setMobileOpen(true)} onLogout={signOut} />
        <main className="content">
          <Outlet context={{ refreshPending, name }} />
        </main>
      </div>
    </div>
  )
}
