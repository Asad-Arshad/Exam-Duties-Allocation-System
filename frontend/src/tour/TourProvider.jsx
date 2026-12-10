import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import useStoredState from '@/hooks/useStoredState'
import CoachMarks from './CoachMarks'
import tours from './tours'
import { TourContext } from './useTour'
import { STORAGE_KEYS } from '@/constants/storageKeys'

// Starts a page's coach marks on the first visit (remembered per browser) and lets the "?" button replay them.
// Automated browsers (navigator.webdriver, e.g. the Playwright tests) never get the automatic tour.
export default function TourProvider({ children }) {
  const { pathname } = useLocation()
  const [seen, setSeen] = useStoredState(STORAGE_KEYS.toursSeen, [])
  const [run, setRun] = useState(null)

  useEffect(() => {
    setRun(null)
    if (!tours[pathname] || seen.includes(pathname) || navigator.webdriver) return
    const timer = setTimeout(() => setRun({ path: pathname, index: 0, direction: 1 }), 700)
    return () => clearTimeout(timer)
  }, [pathname, seen])

  const close = useCallback(() => {
    setSeen((list) => (list.includes(run.path) ? list : [...list, run.path]))
    setRun(null)
  }, [run, setSeen])

  // start() replays the current page's tour; start('exam-iq') runs a named tour that is not tied to a page.
  const start = useCallback((key = pathname) => setRun({ path: key, index: 0, direction: 1 }), [pathname])
  const value = useMemo(() => ({ start, available: Boolean(tours[pathname]), seen }), [start, pathname, seen])

  return (
    <TourContext.Provider value={value}>
      {children}
      {run && (
        <CoachMarks tour={tours[run.path]} index={run.index} direction={run.direction}
          onStep={(index, direction) => setRun({ ...run, index, direction })} onClose={close} />
      )}
    </TourContext.Provider>
  )
}
