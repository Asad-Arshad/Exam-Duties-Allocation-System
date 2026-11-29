import { Moon, Sun } from 'lucide-react'
import Button from '../../components/ui/Button'
import useTheme from '../../hooks/useTheme'
import BrandPanel from './BrandPanel'

// Shared frame of the sign-in, forgot-password and reset-password screens: brand panel, theme toggle, centred card.
export default function AuthShell({ children }) {
  const [theme, toggleTheme] = useTheme()
  return (
    <div className="signin">
      <BrandPanel />
      <main className="signin-main">
        <Button variant="outline-secondary" className="btn-icon signin-theme" onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} icon={theme === 'dark' ? Sun : Moon} />
        {children}
      </main>
    </div>
  )
}
