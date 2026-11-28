import { createContext, useContext } from 'react'

export const ToastContext = createContext({ toast: () => {}, history: [], markAllRead: () => {}, clearHistory: () => {} })

// toast({ tone: 'success' | 'error' | 'warning' | 'info' | 'live', title, text })
export const useToast = () => useContext(ToastContext).toast

// This session's notifications, newest first: { history, markAllRead, clearHistory }.
export const useNotifications = () => useContext(ToastContext)
