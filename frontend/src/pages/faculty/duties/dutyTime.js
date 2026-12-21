import { clockRange } from '@/utils/time'

const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
const DAY = 86_400_000

export const startOf = (d) => new Date(`${d.date}T${d.startTime}`)
export const endOf = (d) => new Date(`${d.date}T${d.endTime}`)
export const hoursOf = (d) => (endOf(d) - startOf(d)) / 3_600_000
export const timeRange = (d) => clockRange(d.startTime, d.endTime)

export const longDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

// "today", "tomorrow", "in 3 days", "2 weeks ago", "in 3 years" - counted in calendar days.
export function relativeDay(iso) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const days = Math.round((new Date(`${iso}T00:00:00`) - today) / DAY)
  if (Math.abs(days) < 14) return rtf.format(days, 'day')
  if (Math.abs(days) < 60) return rtf.format(Math.round(days / 7), 'week')
  if (Math.abs(days) < 365) return rtf.format(Math.round(days / 30), 'month')
  return rtf.format(Math.round(days / 365), 'year')
}

export function groupByDate(duties) {
  const groups = new Map()
  duties.forEach((d) => groups.set(d.date, [...(groups.get(d.date) ?? []), d]))
  return [...groups]
}
