import { useNavigate } from 'react-router-dom'
import { CircleHelp, LogOut, Moon, Sparkles, Sun } from 'lucide-react'
import { useTour } from '@/tour/useTour'
import { ROUTES } from '@/constants/routes'

// Commands for the Ctrl+K palette: every page the role can open, plus a few actions.
export default function useCommands({ links, isAdmin, theme, toggleTheme, signOut }) {
  const navigate = useNavigate()
  const tour = useTour()

  const pages = links.map((l) => ({ id: l.to, label: l.label, group: 'Go to', icon: l.icon, run: () => navigate(l.to) }))
  const actions = [
    ...(isAdmin ? [{ id: 'generate', label: 'Generate a draft roster', group: 'Action', icon: Sparkles, hint: 'allocate', run: () => navigate(ROUTES.adminRoster, { state: { generate: true } }) }] : []),
    { id: 'theme', label: theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme', group: 'Action', icon: theme === 'dark' ? Sun : Moon, hint: 'mode', run: toggleTheme },
    ...(tour.available ? [{ id: 'tips', label: 'Show tips for this page', group: 'Help', icon: CircleHelp, hint: 'tour guide', run: () => tour.start() }] : []),
    { id: 'logout', label: 'Sign out', group: 'Account', icon: LogOut, hint: 'logout', run: signOut },
  ]
  return [...pages, ...actions]
}
