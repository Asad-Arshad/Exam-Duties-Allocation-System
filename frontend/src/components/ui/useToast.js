import { createContext, useContext } from 'react'

export const ToastContext = createContext({ toast: () => {} })

// toast({ tone: 'success' | 'error' | 'warning' | 'info' | 'live', title, text })
export const useToast = () => useContext(ToastContext).toast
