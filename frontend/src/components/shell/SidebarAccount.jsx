import { LogOut } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'

// Bottom of the sidebar: who is signed in (their name, from the access token) and the logout button.
export default function SidebarAccount({ name, role, onLogout }) {
  return (
    <div className="side-account" data-tour="user">
      <Avatar name={name} size={34} />
      <div className="side-account-text">
        <div className="side-account-name" title={name}>{name}</div>
        <div className="side-account-role">Signed in as <Badge tone={role === 'Admin' ? 'accent' : 'info'}>{role}</Badge></div>
      </div>
      <button type="button" className="side-account-logout" onClick={onLogout} aria-label="Logout" title="Logout">
        <LogOut size={17} aria-hidden />
      </button>
    </div>
  )
}
