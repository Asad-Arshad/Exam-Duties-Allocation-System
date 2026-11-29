import { useCallback } from 'react'
import { useAuth } from '../auth/useAuth'
import { useToast } from '../components/ui/useToast'
import { leavePeriod as period } from '../components/leavePeriod'
import { useHubEvent, useRealtime } from './useRealtime'

function AdminNotifications() {
  const { notify } = useRealtime()
  useHubEvent('LeaveRequested', useCallback((e) => notify(`${e.staffName} requested leave for ${period(e)}.`, 'New leave request'), [notify]))
  return null
}

function FacultyNotifications() {
  const { notify } = useRealtime()
  useHubEvent('LeaveDecided', useCallback((e) =>
    notify(`Your leave for ${period(e)} was ${e.status.toLowerCase()}.${e.decisionNote ? ` Note: ${e.decisionNote}` : ''}`, `Leave ${e.status.toLowerCase()}`), [notify]))
  useHubEvent('DutiesRevised', useCallback((e) => notify(e.message, 'Your duties changed'), [notify]))
  const toast = useToast()
  useHubEvent('DutyReminder', useCallback((e) =>
    toast({ tone: 'warning', title: `Your duty starts in ${e.minutesLeft} min: ${e.course} - ${e.room}`, text: 'Open My Duties for the details.' }), [toast]))
  return null
}

// Shows a toast for live events that matter to the logged-in role.
export default function LiveNotifications() {
  const { user } = useAuth()
  return user.role === 'Admin' ? <AdminNotifications /> : <FacultyNotifications />
}
