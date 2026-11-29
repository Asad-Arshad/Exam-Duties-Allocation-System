import { AlertTriangle, BellRing, CheckCircle2, Info, XCircle } from 'lucide-react'

// [icon, colour, default title] per toast tone; shared by the toast stack and the notification centre.
export const tones = {
  success: [CheckCircle2, 'var(--app-success)', 'Done'],
  error: [XCircle, 'var(--app-danger)', 'Something went wrong'],
  warning: [AlertTriangle, 'var(--app-warning)', 'Heads up'],
  info: [Info, 'var(--app-info)', 'Info'],
  live: [BellRing, 'var(--app-accent-text)', 'Live update'],
}
