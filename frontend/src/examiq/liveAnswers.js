import { api } from '@/api/client'
import { ROUTES, rosterFor } from '@/constants/routes'
import { clockRange } from '@/utils/time'

// Questions Exam Duties IQ answers from live data (GET requests only, with the signed-in user's permissions).
const get = async (url) => (await api.get(url)).data
const time = (r) => clockRange(r.startTime, r.endTime)
const day = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const plural = (n, word) => `${n} ${n === 1 ? word : word.endsWith('y') ? `${word.slice(0, -1)}ies` : `${word}s`}`
const capped = (items, max = 8) => (items.length > max ? [...items.slice(0, max), `- ...and ${items.length - max} more`] : items)
const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

async function latestRoster() {
  const latest = (await get('/rosters')).at(-1)
  if (!latest) throw new Error('No roster has been generated yet. Open **Roster** and click **Generate draft**.')
  return latest
}

// "2030-03-04", "4 March 2030", "March 4": returns a test for a roster date string.
function dateFrom(text) {
  const iso = text.match(/\b(\d{4}-\d{2}-\d{2})\b/)
  if (iso) return { label: day(iso[1]), test: (d) => d === iso[1] }
  const m = text.match(new RegExp(`\\b(\\d{1,2})\\s*(${months.join('|')})[a-z]*\\.?(?:\\s+(\\d{4}))?|\\b(${months.join('|')})[a-z]*\\.?\\s+(\\d{1,2})(?:,?\\s+(\\d{4}))?`))
  if (!m) return null
  const dd = String(m[1] ?? m[5]).padStart(2, '0')
  const mm = String(months.indexOf(m[2] ?? m[4]) + 1).padStart(2, '0')
  const yyyy = m[3] ?? m[6]
  return { label: `${dd}/${mm}${yyyy ? `/${yyyy}` : ''}`, test: (d) => (yyyy ? d === `${yyyy}-${mm}-${dd}` : d.endsWith(`-${mm}-${dd}`)) }
}

const roster = { label: 'Open Roster', to: ROUTES.adminRoster }

const admin = [
  {
    match: (t) => dateFrom(t) && /duty|duties|invigilat|who|roster|on /.test(t),
    answer: async (t) => {
      const when = dateFrom(t)
      const rows = (await get(`/rosters/${(await latestRoster()).id}`)).filter((r) => when.test(r.date))
      if (!rows.length) return { lines: [`No duties on ${when.label} in the latest roster.`], links: [roster] }
      return { lines: [`**${plural(rows.length, 'duty')}** on ${day(rows[0].date)}:`, ...capped(rows.map((r) => `- ${time(r)} · ${r.courseCode} · ${r.room}: **${r.staffName}**`))], links: [roster] }
    },
  },
  {
    match: (t) => /vacanc|unfilled|short of|missing|empty seat|open seat/.test(t),
    answer: async () => {
      const latest = await latestRoster()
      const list = await get(`/rosters/${latest.id}/vacancies`)
      if (!list.length) return { lines: [`Version ${latest.versionNo} is **fully staffed**: no vacancies.`], links: [roster] }
      const seats = list.reduce((s, v) => s + v.missing, 0)
      return {
        lines: [`Version ${latest.versionNo} has **${plural(seats, 'open seat')}** in ${plural(list.length, 'slot')}:`, ...capped(list.map((v) => `- ${v.courseCode} · ${v.room}, ${day(v.date)} ${time(v)}: **${v.missing} missing**`))],
        links: [roster], chips: ['What is a vacancy?', 'Who has the most duties?'],
      }
    },
  },
  {
    match: (t) => /pending|leave request|waiting|awaiting/.test(t),
    answer: async () => {
      const list = await get('/leave-requests?status=Pending')
      if (!list.length) return { lines: ['No leave requests are waiting. All clear.'], links: [{ label: 'Leave requests', to: ROUTES.adminLeave }] }
      const period = (l) => (l.startDate === l.endDate ? day(l.startDate) : `${day(l.startDate)} to ${day(l.endDate)}`)
      return { lines: [`**${plural(list.length, 'request')}** waiting for you:`, ...capped(list.map((l) => `- **${l.staffName}**: ${period(l)}${l.reason ? ` (${l.reason})` : ''}`))], links: [{ label: 'Review leave', to: ROUTES.adminLeave }] }
    },
  },
  {
    match: (t) => /most dut|least dut|fewest|workload|busiest|duties per|who has|overloaded|free/.test(t),
    answer: async (t) => {
      const latest = await latestRoster()
      const [rows, staff] = await Promise.all([get(`/rosters/${latest.id}/workload`), get('/staff')])
      const max = Object.fromEntries(staff.map((s) => [s.id, s.maxDuties]))
      const sorted = [...rows].sort((a, b) => (/least|fewest|free/.test(t) ? a.duties - b.duties : b.duties - a.duties))
      return {
        lines: [`Workload in version ${latest.versionNo} (${/least|fewest|free/.test(t) ? 'fewest' : 'most'} first):`, ...capped(sorted.map((w) => `- **${w.staffName}**: ${w.duties} / ${max[w.staffId] ?? '?'} duties, ${w.totalHours} h`), 6)],
        links: [roster], chips: ['How many vacancies?', 'Maximum duties'],
      }
    },
  },
  {
    match: (t) => /publish|roster status|latest roster|which version|current version|draft/.test(t) && !/how|what is|difference|mean|explain|what are/.test(t),
    answer: async () => {
      const versions = await get('/rosters')
      const latest = versions.at(-1)
      if (!latest) return { lines: ['No roster yet. Generate a draft to start.'], links: [roster] }
      const published = versions.filter((v) => v.status === 'Published').at(-1)
      return {
        lines: [`The latest roster is **version ${latest.versionNo} (${latest.status})**.`, published ? `Faculty currently see **version ${published.versionNo}**, published ${day(published.publishedAt.slice(0, 10))}.` : 'Nothing has been published yet, so faculty do not see any duties.'],
        links: [roster], chips: latest.status === 'Draft' ? ['How do I publish?', 'How many vacancies?'] : ['Who has the most duties?'],
      }
    },
  },
  {
    match: (t) => /how many|number of|count|total/.test(t) && /faculty|teacher|staff|people|room|course|session|exam|slot/.test(t) && !/invigilator|seat|per |need/.test(t),
    answer: async (t) => {
      const kinds = [['faculty', /faculty|teacher|staff|people/, '/staff', (l) => l.filter((s) => s.role === 'Faculty').length], ['rooms', /room/, '/rooms'], ['courses', /course/, '/courses'], ['exam sessions', /session|exam/, '/sessions'], ['room slots', /slot/, '/slots']]
      const asked = kinds.filter(([, re]) => re.test(t))
      const counts = await Promise.all(asked.map(async ([name, , url, count = (l) => l.length]) => `- **${count(await get(url))}** ${name}`))
      return { lines: ['Right now EDAS has:', ...counts] }
    },
  },
  {
    match: (t) => /unavailab|who is off|on leave|absent/.test(t),
    answer: async () => {
      const [list, staff] = await Promise.all([get('/unavailabilities'), get('/staff')])
      const names = Object.fromEntries(staff.map((s) => [s.id, s.name]))
      if (!list.length) return { lines: ['Nobody has unavailability recorded.'] }
      const sorted = [...list].sort((a, b) => a.date.localeCompare(b.date))
      return { lines: [`**${plural(list.length, 'unavailability entry')}**:`, ...capped(sorted.map((u) => `- **${names[u.staffId] ?? 'Someone'}**: ${day(u.date)} ${time(u)}`))], links: [{ label: 'Unavailability', to: ROUTES.adminUnavailability }] }
    },
  },
]

// A faculty member's name in the question ("Ali Raza's duties", "what is Fatima doing").
const personDuties = {
  match: () => true,
  answer: async (t, raw) => {
    const staff = (await get('/staff')).filter((s) => s.role === 'Faculty')
    const person = staff.find((s) => raw.includes(s.name.toLowerCase())) ?? staff.find((s) => s.name.toLowerCase().split(' ').some((w) => w.length > 2 && new RegExp(`\\b${w}\\b`).test(raw)))
    if (!person) return null
    const latest = await latestRoster()
    const rows = await get(`/rosters/${latest.id}?staffId=${person.id}`)
    if (!rows.length) return { lines: [`**${person.name}** has no duties in version ${latest.versionNo} (max ${person.maxDuties}).`], links: [roster] }
    return { lines: [`**${person.name}** has ${plural(rows.length, 'duty')} in version ${latest.versionNo} (max ${person.maxDuties}):`, ...capped(rows.map((r) => `- ${day(r.date)} ${time(r)} · ${r.courseCode} · ${r.room}`))], links: [{ label: 'Open in Roster', to: rosterFor(latest.id, person.id) }] }
  },
}

const faculty = [
  {
    match: (t) => /next|upcoming|soon|when is my|when do i/.test(t),
    answer: async () => {
      const now = new Date()
      const next = (await get('/my-duties')).filter((d) => new Date(`${d.date}T${d.endTime}`) >= now).sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))[0]
      if (!next) return { lines: ['You have no upcoming duties in the published roster.'], links: [{ label: 'My Duties', to: ROUTES.myDuties }] }
      return { lines: ['Your next duty:', `- **${next.courseCode} · ${next.courseName}**`, `- ${day(next.date)}, ${time(next)}`, `- Room: **${next.room}**`], links: [{ label: 'My Duties', to: ROUTES.myDuties }] }
    },
  },
  {
    match: (t) => /\bmy duties\b|how many dut|schedule|my rooms|hours|my exams/.test(t),
    answer: async () => {
      const duties = (await get('/my-duties')).sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
      if (!duties.length) return { lines: ['You have no duties in the published roster yet.'], links: [{ label: 'My Duties', to: ROUTES.myDuties }] }
      const hours = duties.reduce((s, d) => s + (new Date(`${d.date}T${d.endTime}`) - new Date(`${d.date}T${d.startTime}`)) / 3_600_000, 0)
      return { lines: [`You have **${plural(duties.length, 'duty')}** (${Math.round(hours * 10) / 10} hours):`, ...capped(duties.map((d) => `- ${day(d.date)} ${time(d)} · ${d.courseCode} · ${d.room}`))], links: [{ label: 'My Duties', to: ROUTES.myDuties }] }
    },
  },
  {
    match: (t) => /status|my leave|my request|approved|rejected|pending/.test(t) && !/cancel|withdraw|how do|what now|why/.test(t),
    answer: async () => {
      const list = await get('/leave-requests/mine')
      if (!list.length) return { lines: ['You have not requested any leave yet.'], links: [{ label: 'Request leave', to: ROUTES.leave }] }
      const period = (l) => (l.startDate === l.endDate ? day(l.startDate) : `${day(l.startDate)} to ${day(l.endDate)}`)
      return { lines: ['Your leave requests:', ...capped(list.map((l) => `- ${period(l)}: **${l.status}**${l.decisionNote ? ` (note: ${l.decisionNote})` : ''}`))], links: [{ label: 'Leave', to: ROUTES.leave }] }
    },
  },
]

// Returns a live answer, null when no live question matched, or an error answer when loading failed.
export async function liveAnswer(text, role, raw = text) {
  const intents = role === 'Admin' ? [...admin, personDuties] : faculty
  for (const intent of intents) {
    if (!intent.match(text)) continue
    try {
      const result = await intent.answer(text, raw)
      if (result) return result
    } catch (err) {
      const reason = err.response ? err.response.data?.title ?? `request failed (${err.response.status})` : err.message
      return { lines: [`I could not load that: ${reason}`] }
    }
  }
  return null
}
