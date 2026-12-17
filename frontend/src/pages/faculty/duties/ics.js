// Builds an iCalendar (.ics, RFC 5545) file from My Duties rows so faculty can import them into Google Calendar or Outlook.

// Exam times are Pakistan time (UTC+5, no daylight saving). Converting to UTC here keeps the file right whatever
// time zone the browser or calendar app uses.
const PAKISTAN_OFFSET_HOURS = 5

const pad = (n) => String(n).padStart(2, '0')

// "2030-03-04" + "09:00:00" (Pakistan) -> "20300304T040000Z"
export function utcStamp(date, time) {
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm, ss = 0] = time.split(':').map(Number)
  const t = new Date(Date.UTC(y, m - 1, d, hh - PAKISTAN_OFFSET_HOURS, mm, ss))
  return `${t.getUTCFullYear()}${pad(t.getUTCMonth() + 1)}${pad(t.getUTCDate())}T${pad(t.getUTCHours())}${pad(t.getUTCMinutes())}${pad(t.getUTCSeconds())}Z`
}

const nowStamp = (now) => now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

// Text values escape backslash, semicolon, comma and new lines.
export const escapeText = (value) => String(value ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

// Lines longer than 75 characters continue on the next line, which starts with a space.
function fold(line) {
  const parts = [line.slice(0, 75)]
  for (let i = 75; i < line.length; i += 74) parts.push(line.slice(i, i + 74))
  return parts.join('\r\n ')
}

export function toIcs(duties, now = new Date()) {
  const stamp = nowStamp(now)
  const events = duties.flatMap((d) => [
    'BEGIN:VEVENT',
    `UID:edas-duty-${d.assignmentId}@edas`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${utcStamp(d.date, d.startTime)}`,
    `DTEND:${utcStamp(d.date, d.endTime)}`,
    `SUMMARY:${escapeText(`Invigilation: ${d.courseCode} - ${d.courseName}`)}`,
    `LOCATION:${escapeText(d.room)}`,
    'END:VEVENT',
  ])
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EDAS//My Duties//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...events, 'END:VCALENDAR']
  return lines.map(fold).join('\r\n') + '\r\n'
}

// Downloads the duties as my-duties.ics, the same way the roster CSV export downloads a file.
export function downloadIcs(duties) {
  const blob = new Blob([toIcs(duties)], { type: 'text/calendar;charset=utf-8' })
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'my-duties.ics' })
  link.click()
  URL.revokeObjectURL(link.href)
}
