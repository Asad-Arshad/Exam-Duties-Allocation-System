export const noFilter = { staffId: '', date: '', roomId: '' }

const slotKey = (r) => `${r.date}|${r.startTime}|${r.courseCode}|${r.room}`
const byText = (a, b) => (a < b ? -1 : a > b ? 1 : 0)

// Groups roster rows and vacancies into date -> session time -> room slots. Required = assigned + missing (from the API).
export function buildSlots(rows, vacancies) {
  const slots = new Map()
  const names = Object.fromEntries(rows.map((r) => [r.courseCode, r.courseName]))
  const slotFor = (r) => {
    const key = slotKey(r)
    if (!slots.has(key)) {
      slots.set(key, { key, date: r.date, startTime: r.startTime, endTime: r.endTime, courseCode: r.courseCode, courseName: names[r.courseCode], room: r.room, people: [], missing: 0 })
    }
    return slots.get(key)
  }
  rows.forEach((r) => slotFor(r).people.push(r))
  // Vacancies also say why seats stayed empty: people unavailable, busy elsewhere, or at their duty limit.
  vacancies.forEach((v) => Object.assign(slotFor(v), { missing: v.missing, reasons: { unavailable: v.unavailableCount, busy: v.busyCount, atLimit: v.atLimitCount } }))
  return [...slots.values()]
}

// Day -> exam session (same time and course) -> its room slots, all in time order.
export function groupSlots(slots) {
  const days = new Map()
  ;[...slots].sort((a, b) => byText(slotKey(a), slotKey(b))).forEach((s) => {
    const sessions = days.get(s.date) ?? new Map()
    const key = `${s.startTime}|${s.endTime}|${s.courseCode}`
    const session = sessions.get(key) ?? { key, startTime: s.startTime, endTime: s.endTime, courseCode: s.courseCode, courseName: s.courseName, slots: [] }
    session.slots.push(s)
    sessions.set(key, session)
    days.set(s.date, sessions)
  })
  return [...days].map(([date, sessions]) => ({ date, sessions: [...sessions.values()] }))
}

// Seats assigned and required across a list of slots.
export const seatTotals = (slots) => slots.reduce((t, s) => ({ filled: t.filled + s.people.length, required: t.required + s.people.length + s.missing }), { filled: 0, required: 0 })
