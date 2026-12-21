import { expect, test } from '@playwright/test'
import { ADMIN } from './helpers'

// Test-phase API test cases TC-01..TC-20. Each one checks a requirement from the proposal (FR / NFR / BR)
// that no other automated test covers yet. They run against the e2e stack's own API and fresh database.
// A failing case is a defect found in the system, not a broken test: see the expected result in its title.

const API = '/api'
const run = Date.now()
const FUTURE = '2031-06-' // dates far from the seeded 2030 exams, so these cases never disturb other tests

async function tokenFor(request, { email, password }) {
  const res = await request.post(`${API}/auth/login`, { data: { email, password } })
  expect(res.status(), `login ${email}`).toBe(200)
  return (await res.json()).accessToken
}

const auth = (token) => ({ headers: { Authorization: `Bearer ${token}` } })

// A new faculty member just for one case, so seeded accounts used by other tests are never locked or changed.
async function newFaculty(request, admin, tag) {
  const user = { name: `TC ${tag}`, email: `tc-${tag}-${run}@edas.test`, password: 'Faculty@123', role: 'Faculty', maxDuties: 3 }
  const res = await request.post(`${API}/staff`, { ...auth(admin), data: user })
  expect(res.status()).toBe(201)
  return { ...user, id: (await res.json()).id }
}

async function idOf(request, admin, path, match) {
  const items = await (await request.get(`${API}/${path}`, auth(admin))).json()
  return items.find(match).id
}

// A session that a roster has used. Only such a session is kept (flagged deleted) when deleted, so it can be
// restored; a session nothing refers to is removed for good.
async function usedSession(request, code, date) {
  const courseId = await idOf(request, admin, 'courses', (c) => c.code === code)
  const roomId = await idOf(request, admin, 'rooms', (r) => r.name === 'Room 3')
  const session = await (await request.post(`${API}/sessions`, { ...auth(admin), data: { courseId, date, startTime: '09:00:00', endTime: '11:00:00' } })).json()
  expect((await request.post(`${API}/slots`, { ...auth(admin), data: { examSessionId: session.id, roomId, required: 1 } })).status()).toBe(201)
  expect((await request.post(`${API}/rosters/generate`, auth(admin))).status()).toBe(200)
  return { ...session, courseId }
}

let admin

test.beforeAll(async ({ request }) => { admin = await tokenFor(request, ADMIN) })

test('TC-01 FR-01: five wrong passwords lock the account; even the right password then gets 429', async ({ request }) => {
  const user = await newFaculty(request, admin, 'lock')
  for (let i = 0; i < 5; i++) {
    expect((await request.post(`${API}/auth/login`, { data: { email: user.email, password: 'Wrong-pass-1' } })).status()).toBe(401)
  }
  const res = await request.post(`${API}/auth/login`, { data: { email: user.email, password: user.password } })
  expect(res.status()).toBe(429)
  expect((await res.json()).title).toMatch(/Try again in \d+ minute/)
})

test('TC-02 FR-01: email is not case-sensitive at sign-in', async ({ request }) => {
  const res = await request.post(`${API}/auth/login`, { data: { email: ADMIN.email.toUpperCase(), password: ADMIN.password } })
  expect(res.status()).toBe(200)
})

test('TC-03 NFR-01: the access token carries the role and expires after 15 minutes', async () => {
  const payload = JSON.parse(Buffer.from(admin.split('.')[1], 'base64url').toString())
  const role = payload.role ?? payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']
  expect(role).toBe('Admin')
  expect(payload.exp - payload.iat).toBe(15 * 60)
})

test('TC-04 FR-01: a faculty member cannot list everyone\'s leave requests (403)', async ({ request }) => {
  const user = await newFaculty(request, admin, 'leave403')
  const faculty = await tokenFor(request, user)
  expect((await request.get(`${API}/leave-requests`, auth(faculty))).status()).toBe(403)
})

test('TC-05 NFR-02: a broken JSON body gets 400 without technical details', async ({ request }) => {
  const res = await request.post(`${API}/rooms`, { headers: { ...auth(admin).headers, 'Content-Type': 'application/json' }, data: '{"name": ' })
  expect(res.status()).toBe(400)
  expect(await res.text()).not.toMatch(/Exception|StackTrace|\s{3}at |Edas\.Api\./)
})

test('TC-06 NFR-01: password reset answers the same for a known and an unknown email', async ({ request }) => {
  const known = await request.post(`${API}/auth/forgot-password`, { data: { email: 'ali@edas.test' } })
  const unknown = await request.post(`${API}/auth/forgot-password`, { data: { email: `nobody-${run}@edas.test` } })
  expect(unknown.status()).toBe(known.status())
  expect(await unknown.json()).toEqual(await known.json())
})

test('TC-07 FR-03: a duty limit above 100 is rejected (400)', async ({ request }) => {
  const res = await request.post(`${API}/staff`, { ...auth(admin), data: { name: 'Too Many', email: `limit-${run}@edas.test`, password: 'Faculty@123', role: 'Faculty', maxDuties: 101 } })
  expect(res.status()).toBe(400)
})

test('TC-08 FR-04: the same course cannot get a second session at the same date and time', async ({ request }) => {
  const courseId = await idOf(request, admin, 'courses', (c) => c.code === 'CS101')
  const session = { courseId, date: `${FUTURE}02`, startTime: '09:00:00', endTime: '12:00:00' }
  const first = await request.post(`${API}/sessions`, { ...auth(admin), data: session })
  expect(first.status()).toBe(201)
  const second = await request.post(`${API}/sessions`, { ...auth(admin), data: session })
  for (const res of [first, second]) if (res.status() === 201) await request.delete(`${API}/sessions/${(await res.json()).id}`, auth(admin))
  expect([409, 422]).toContain(second.status())
})

test('TC-09 FR-04: the session date filter rejects bad input and treats a blank value as no filter', async ({ request }) => {
  expect((await request.get(`${API}/sessions?from=04-03-2030`, auth(admin))).status()).toBe(400)
  expect((await request.get(`${API}/sessions?from=2030-03-07&to=2030-03-04`, auth(admin))).status()).toBe(400)
  const all = await (await request.get(`${API}/sessions`, auth(admin))).json()
  const blank = await request.get(`${API}/sessions?from=&to=`, auth(admin))
  expect(blank.status()).toBe(200)
  expect((await blank.json()).length).toBe(all.length)
  const day = await (await request.get(`${API}/sessions?from=2030-03-04&to=2030-03-04`, auth(admin))).json()
  expect(day.length).toBeGreaterThan(0)
  expect(day.every((s) => s.date === '2030-03-04')).toBe(true)
})

test('TC-10 FR-04: a deleted session is listed as deleted and can be restored', async ({ request }) => {
  const created = await usedSession(request, 'CS102', `${FUTURE}03`)
  expect((await request.delete(`${API}/sessions/${created.id}`, auth(admin))).status()).toBe(204)
  const deleted = await (await request.get(`${API}/sessions/deleted`, auth(admin))).json()
  expect(deleted.map((s) => s.id)).toContain(created.id)
  expect((await request.post(`${API}/sessions/${created.id}/restore`, auth(admin))).status()).toBe(204)
  expect((await request.get(`${API}/sessions/${created.id}`, auth(admin))).status()).toBe(200)
  await request.delete(`${API}/sessions/${created.id}`, auth(admin))
})

test('TC-11 FR-04: restore is refused while an identical active session exists (422)', async ({ request }) => {
  const old = await usedSession(request, 'CS103', `${FUTURE}04`)
  expect((await request.delete(`${API}/sessions/${old.id}`, auth(admin))).status()).toBe(204)
  const session = { courseId: old.courseId, date: old.date, startTime: old.startTime, endTime: old.endTime }
  const active = await (await request.post(`${API}/sessions`, { ...auth(admin), data: session })).json()
  const res = await request.post(`${API}/sessions/${old.id}/restore`, auth(admin))
  await request.delete(`${API}/sessions/${active.id}`, auth(admin))
  expect(res.status()).toBe(422)
  expect((await res.json()).reason).toMatch(/already/)
})

test('TC-12 NFR-02: a room slot for a room that does not exist gets a clear "not found" error (400/404)', async ({ request }) => {
  const sessionId = (await (await request.get(`${API}/sessions`, auth(admin))).json())[0].id
  const res = await request.post(`${API}/slots`, { ...auth(admin), data: { examSessionId: sessionId, roomId: 999999, required: 1 } })
  if (res.status() === 201) await request.delete(`${API}/slots/${(await res.json()).id}`, auth(admin))
  expect([400, 404]).toContain(res.status())
})

test('TC-13 FR-05: a room cannot need zero invigilators (400)', async ({ request }) => {
  const sessionId = (await (await request.get(`${API}/sessions`, auth(admin))).json())[0].id
  const roomId = await idOf(request, admin, 'rooms', (r) => r.name === 'Room 3')
  const res = await request.post(`${API}/slots`, { ...auth(admin), data: { examSessionId: sessionId, roomId, required: 0 } })
  expect(res.status()).toBe(400)
})

test('TC-14 FR-04: one room cannot host two exams at overlapping times', async ({ request }) => {
  const [ma, ph] = await Promise.all(['MA101', 'PH101'].map((code) => idOf(request, admin, 'courses', (c) => c.code === code)))
  const roomId = await idOf(request, admin, 'rooms', (r) => r.name === 'Room 1')
  const a = await (await request.post(`${API}/sessions`, { ...auth(admin), data: { courseId: ma, date: `${FUTURE}05`, startTime: '09:00:00', endTime: '12:00:00' } })).json()
  const b = await (await request.post(`${API}/sessions`, { ...auth(admin), data: { courseId: ph, date: `${FUTURE}05`, startTime: '10:00:00', endTime: '13:00:00' } })).json()
  const first = await request.post(`${API}/slots`, { ...auth(admin), data: { examSessionId: a.id, roomId, required: 1 } })
  expect(first.status()).toBe(201)
  const clash = await request.post(`${API}/slots`, { ...auth(admin), data: { examSessionId: b.id, roomId, required: 1 } })
  for (const res of [first, clash]) if (res.status() === 201) await request.delete(`${API}/slots/${(await res.json()).id}`, auth(admin))
  await request.delete(`${API}/sessions/${a.id}`, auth(admin))
  await request.delete(`${API}/sessions/${b.id}`, auth(admin))
  expect([409, 422]).toContain(clash.status())
})

test('TC-15 own-course rule: a course teacher must be a faculty member, not an admin (400)', async ({ request }) => {
  const adminId = await idOf(request, admin, 'staff', (s) => s.email === ADMIN.email)
  const res = await request.post(`${API}/courses`, { ...auth(admin), data: { code: `TC${run}`.slice(0, 12), title: 'Teacher check', teacherId: adminId } })
  if (res.status() === 201) await request.delete(`${API}/courses/${(await res.json()).id}`, auth(admin))
  expect(res.status()).toBe(400)
})

test('TC-16 own-course rule: the allocation never puts a teacher in their own course\'s exam', async ({ request }) => {
  const course = (await (await request.get(`${API}/courses`, auth(admin))).json()).find((c) => c.code === 'CS101')
  const aliId = await idOf(request, admin, 'staff', (s) => s.email === 'ali@edas.test')
  await request.put(`${API}/courses/${course.id}`, { ...auth(admin), data: { code: course.code, title: course.title, teacherId: aliId } })
  try {
    const generated = await request.post(`${API}/rosters/generate`, auth(admin))
    expect(generated.status()).toBe(200)
    const versions = await (await request.get(`${API}/rosters`, auth(admin))).json()
    const draft = versions.find((v) => v.status === 'Draft')
    const rows = await (await request.get(`${API}/rosters/${draft.id}`, auth(admin))).json()
    expect(rows.some((r) => r.courseCode === 'CS101')).toBe(true)
    expect(rows.filter((r) => r.courseCode === 'CS101' && r.staffId === aliId)).toHaveLength(0)
  } finally {
    await request.put(`${API}/courses/${course.id}`, { ...auth(admin), data: { code: course.code, title: course.title, teacherId: course.teacherId ?? null } })
  }
})

test('TC-17 FR-12: a faculty member with duties in a published roster cannot be deleted (409)', async ({ request }) => {
  const versions = await (await request.get(`${API}/rosters`, auth(admin))).json()
  const published = versions.filter((v) => v.status === 'Published').at(-1)
  expect(published, 'needs the roster test to have published a version').toBeTruthy()
  const rows = await (await request.get(`${API}/rosters/${published.id}`, auth(admin))).json()
  const staffId = rows[0].staffId
  expect((await request.delete(`${API}/staff/${staffId}`, auth(admin))).status()).toBe(409)
  expect((await request.get(`${API}/staff/${staffId}`, auth(admin))).status()).toBe(200)
  expect(await (await request.get(`${API}/rosters/${published.id}`, auth(admin))).json()).toEqual(rows)
})

test('TC-18 FR-11: the CSV export makes formula-like text harmless for Excel', async ({ request }) => {
  const course = (await (await request.get(`${API}/courses`, auth(admin))).json()).find((c) => c.code === 'CS101')
  await request.put(`${API}/courses/${course.id}`, { ...auth(admin), data: { code: course.code, title: '=HYPERLINK("http://evil.test")', teacherId: null } })
  try {
    await request.post(`${API}/rosters/generate`, auth(admin))
    const draft = (await (await request.get(`${API}/rosters`, auth(admin))).json()).find((v) => v.status === 'Draft')
    const csv = await (await request.get(`${API}/rosters/${draft.id}/export`, auth(admin))).text()
    expect(csv).toContain('"\'=HYPERLINK(""http://evil.test"")"')
    expect(csv).not.toMatch(/(^|,)"?=HYPERLINK/m)
  } finally {
    await request.put(`${API}/courses/${course.id}`, { ...auth(admin), data: { code: course.code, title: course.title, teacherId: course.teacherId ?? null } })
  }
})

test('TC-19 leave: a second request overlapping a pending one is refused (422)', async ({ request }) => {
  const user = await newFaculty(request, admin, 'overlap')
  const faculty = await tokenFor(request, user)
  const first = await request.post(`${API}/leave-requests`, { ...auth(faculty), data: { startDate: `${FUTURE}10`, endDate: `${FUTURE}12`, reason: 'TC-19' } })
  expect(first.status()).toBe(201)
  const second = await request.post(`${API}/leave-requests`, { ...auth(faculty), data: { startDate: `${FUTURE}12`, endDate: `${FUTURE}14`, reason: 'TC-19' } })
  expect(second.status()).toBe(422)
  expect((await second.json()).reason).toMatch(/already have/)
})

test('TC-20 NFR-01: API responses tell the browser not to guess content types (X-Content-Type-Options: nosniff)', async ({ request }) => {
  const res = await request.get(`${API}/rooms`, auth(admin))
  expect(res.status()).toBe(200)
  expect(res.headers()['x-content-type-options']).toBe('nosniff')
})
