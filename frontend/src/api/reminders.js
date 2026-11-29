import { api } from './client'

// Admin reminder endpoints (Backend RemindersController, /api/reminders).
export const reminderListUrl = ({ status, date, staffId, page, pageSize }) => {
  const params = new URLSearchParams({ page, pageSize })
  if (status) params.set('status', status)
  if (date) params.set('date', date)
  if (staffId) params.set('staffId', staffId)
  return `/reminders?${params}`
}
export const retryReminder = (id) => api.post(`/reminders/${id}/retry`)
export const sendTestReminder = () => api.post('/reminders/test').then(({ data }) => data.message)
export const simulateReminders = (nowLocal) => api.post('/reminders/simulate', { nowLocal }).then(({ data }) => data)
