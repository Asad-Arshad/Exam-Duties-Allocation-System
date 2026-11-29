import { useCallback, useMemo, useState } from 'react'
import { Toast } from 'react-bootstrap'
import { X } from 'lucide-react'
import { tones } from './toastTones'
import { ToastContext } from './useToast'

// One toast stack for the whole app: action results and live SignalR events look the same.
// Every toast is also kept (last 30, this session only) for the notification centre in the top bar.
export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const [history, setHistory] = useState([])
  const toast = useCallback(({ tone = 'success', title, text }) => {
    const item = { id: crypto.randomUUID(), tone, title, text, at: new Date(), read: false }
    setToasts((list) => [...list, item])
    setHistory((list) => [item, ...list].slice(0, 30))
  }, [])
  const dismiss = (id) => setToasts((list) => list.filter((t) => t.id !== id))
  const markAllRead = useCallback(() => setHistory((list) => list.map((n) => (n.read ? n : { ...n, read: true }))), [])
  const clearHistory = useCallback(() => setHistory([]), [])
  const value = useMemo(() => ({ toast, history, markAllRead, clearHistory }), [toast, history, markAllRead, clearHistory])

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
