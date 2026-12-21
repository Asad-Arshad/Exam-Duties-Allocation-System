// Times come from the API as "15:00:00" (24-hour). The app shows them in 12-hour form: "3:00 PM".
export function clock(time) {
  const [h, m] = String(time).split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

// "15:00:00", "17:30:00" -> "3:00 PM - 5:30 PM"
export const clockRange = (start, end) => `${clock(start)} - ${clock(end)}`

// Dates come from the API as "2026-12-23" (yyyy-MM-dd). The app shows them as day/month/year: "23/12/2026".
export function dmy(iso) {
  const [y, m, d] = String(iso).split('-')
  return d && m && y ? `${d}/${m}/${y}` : String(iso ?? '')
}
