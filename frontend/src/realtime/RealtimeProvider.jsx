import { useCallback, useEffect, useMemo, useState } from 'react'
import { HubConnectionBuilder } from '@microsoft/signalr'
import { getAccessToken } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { useToast } from '../components/ui/useToast'
import { RealtimeContext } from './useRealtime'

// One SignalR connection per logged-in user (keyed by id, so re-renders never open a second one), shared by every page.
export default function RealtimeProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id
  const toast = useToast()
  const [connection, setConnection] = useState(null)
  const [status, setStatus] = useState('disconnected')

  useEffect(() => {
    if (!userId) return
    const hub = new HubConnectionBuilder()
      .withUrl('/hubs/notifications', { accessTokenFactory: getAccessToken })
      .withAutomaticReconnect()
      .build()
    hub.onreconnecting(() => setStatus('reconnecting'))
    hub.onreconnected(() => setStatus('connected'))
    hub.onclose(() => setStatus('disconnected'))
    setStatus('connecting')
    hub.start().then(() => setStatus('connected')).catch(() => setStatus('disconnected'))
    setConnection(hub)
    return () => { hub.stop(); setConnection(null) }
  }, [userId])

  const notify = useCallback((text, title) => toast({ tone: 'live', title, text }), [toast])
  const value = useMemo(() => ({ connection, status, notify }), [connection, status, notify])

  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>
}
