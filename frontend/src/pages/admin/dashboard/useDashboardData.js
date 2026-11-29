import { useCallback, useEffect, useState } from 'react'
import { api } from '../../../api/client'
import { errorMessage } from '../../../api/errors'
import { upcomingExams } from './upcoming'

const lists = ['/staff', '/rooms', '/courses', '/sessions', '/slots', '/rosters', '/leave-requests?status=Pending']

// Loads every list the dashboard summarises, then the latest roster version's workload and vacancies.
export default function useDashboardData() {
  const [state, setState] = useState({ data: null, error: '' })

  const reload = useCallback(async () => {
    setState({ data: null, error: '' })
    try {
      const [staff, rooms, courses, sessions, slots, rosters, pending] = (await Promise.all(lists.map((url) => api.get(url)))).map((r) => r.data)
      const latest = rosters.at(-1) ?? null
      const [workload, vacancies] = latest
        ? (await Promise.all([api.get(`/rosters/${latest.id}/workload`), api.get(`/rosters/${latest.id}/vacancies`)])).map((r) => r.data)
        : [[], []]
      const maxById = Object.fromEntries(staff.map((s) => [s.id, s.maxDuties]))
      setState({
        error: '',
        data: {
          faculty: staff.filter((s) => s.role === 'Faculty').length,
          rooms: rooms.length, courses: courses.length, sessions: sessions.length, slots: slots.length,
          latest, pending: pending.length, vacancies,
          upcoming: upcomingExams(sessions, courses, slots),
          workload: workload.map((w) => ({ ...w, maxDuties: maxById[w.staffId] })),
        },
      })
    } catch (err) {
      setState({ data: null, error: errorMessage(err) })
    }
  }, [])

  useEffect(() => { reload() }, [reload])
  return { ...state, reload }
}
