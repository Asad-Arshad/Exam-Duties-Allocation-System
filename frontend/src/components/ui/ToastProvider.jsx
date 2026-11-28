import { useCallback, useMemo, useState } from 'react'
import { Toast } from 'react-bootstrap'
import { AlertTriangle, BellRing, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { ToastContext } from './useToast'

const tones = {
  success: [CheckCircle2, 'var(--app-success)', 'Done'],
  error: [XCircle, 'var(--app-danger)', 'Something went wrong'],
  warning: [AlertTriangle, 'var(--app-warning)', 'Heads up'],
  info: [Info, 'var(--app-info)', 'Info'],
  live: [BellRing, 'var(--app-accent-text)', 'Live update'],
}

// One toast stack for the whole app: action results and live SignalR events look the same.
export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const toast = useCallback(({ tone = 'success', title, text }) =>
    setToasts((list) => [...list, { id: crypto.randomUUID(), tone, title, text }]), [])
  const dismiss = (id) => setToasts((list) => list.filter((t) => t.id !== id))
  const value = useMemo(() => ({ toast }), [toast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => {
          const [Icon, colour, fallbackTitle] = tones[t.tone]
          return (
            <Toast key={t.id} className="app-toast" style={{ '--tone': colour }} onClose={() => dismiss(t.id)}
              delay={t.tone === 'error' || t.tone === 'live' ? 9000 : 5000} autohide>
              <Toast.Body>
                <Icon size={20} className="toast-icon" aria-hidden />
                <div className="flex-grow-1 min-w-0">
                  <div className="toast-title">{t.title ?? fallbackTitle}</div>
                  <div className="small">{t.text}</div>
                </div>
                <button type="button" className="btn btn-ghost btn-sm btn-icon" aria-label="Dismiss notification" onClick={() => dismiss(t.id)}><X size={16} /></button>
              </Toast.Body>
            </Toast>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
