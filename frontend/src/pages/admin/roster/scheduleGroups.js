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
  vacancies.forEach((v) => { slotFor(v).missing = v.missing })
  return [...slots.values()]
}

export function groupSlots(slots) {
  const dates = new Map()
  ;[...slots].sort((a, b) => byText(slotKey(a), slotKey(b))).forEach((s) => {
    const times = dates.get(s.date) ?? new Map()
    const time = `${s.startTime.slice(0, 5)} - ${s.endTime.slice(0, 5)}`
    times.set(time, [...(times.get(time) ?? []), s])
    dates.set(s.date, times)
  })
  return [...dates].map(([date, times]) => ({ date, times: [...times].map(([time, list]) => ({ time, slots: list })) }))
}

export const prettyDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
