import { Dropdown } from 'react-bootstrap'
import { Bell, BellOff } from 'lucide-react'
import { tones } from '@/components/ui/toastTones'
import { useNotifications } from '@/components/ui/useToast'

const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
const ago = (date) => {
  const minutes = Math.round((date - new Date()) / 60000)
  return Math.abs(minutes) < 1 ? 'just now' : Math.abs(minutes) < 60 ? rtf.format(minutes, 'minute') : rtf.format(Math.round(minutes / 60), 'hour')
}

// Notification centre: every toast of this session, newest first; opening it marks them read.
export default function NotificationBell() {
  const { history, markAllRead, clearHistory } = useNotifications()
  const unread = history.filter((n) => !n.read).length

  return (
    <Dropdown align="end" onToggle={(open) => open && markAllRead()}>
      <Dropdown.Toggle as="button" type="button" className="btn btn-ghost btn-icon bell-toggle" data-tour="bell"
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}>
        <Bell size={18} aria-hidden />
        {unread > 0 && <span className="bell-badge" aria-hidden>{unread > 9 ? '9+' : unread}</span>}
      </Dropdown.Toggle>
      <Dropdown.Menu className="bell-menu">
        <div className="bell-head">
          <strong>Notifications</strong>
          {history.length > 0 && <button type="button" className="btn btn-link btn-sm p-0" onClick={clearHistory}>Clear</button>}
        </div>
        {history.length === 0 && <div className="bell-empty"><BellOff size={20} aria-hidden />Nothing yet. Updates and results appear here.</div>}
        <ul className="bell-list">
          {history.map((n) => {
            const [Icon, colour, fallback] = tones[n.tone]
            return (
              <li key={n.id} className={n.read ? '' : 'is-new'}>
                <span className="bell-icon" style={{ '--tone': colour }}><Icon size={15} aria-hidden /></span>
                <span className="min-w-0">
                  <span className="bell-title">{n.title ?? fallback}</span>
                  <span className="bell-text">{n.text}</span>
                </span>
                <time className="bell-time" dateTime={n.at.toISOString()}>{ago(n.at)}</time>
              </li>
            )
          })}
        </ul>
      </Dropdown.Menu>
    </Dropdown>
  )
}
