import { expect, test } from '@playwright/test'
import { ADMIN, fill, login, remove, row } from './helpers'

test.beforeEach(async ({ page }) => login(page, ADMIN))

test('seeded exam shows its rooms', async ({ page }) => {
  await page.getByRole('link', { name: 'Exam Sessions' }).click()
  await row(page, '04/03/2030').filter({ hasText: '9:00 AM - 12:00 PM' }).getByRole('button', { name: 'Rooms' }).click()
  const panel = page.locator('.card', { hasText: 'Rooms for' })
  await expect(panel.getByRole('heading')).toHaveText(/^Rooms for \S+ - .+ \(04\/03\/2030, 9:00 AM - 12:00 PM\)$/)
  await expect(panel.getByRole('row', { name: /Room 1/ })).toBeVisible()
  await expect(panel.getByRole('row', { name: /Room 2/ })).toBeVisible()
})

test('sessions filter: upcoming by default, past, all', async ({ page }) => {
  await page.getByRole('link', { name: 'Exam Sessions' }).click()
  const show = page.getByLabel('Show sessions')
  await expect(show).toHaveValue('upcoming')
  await expect(row(page, '04/03/2030').first()).toBeVisible()
  await show.selectOption('past')
  await expect(page.getByText('No past sessions')).toBeVisible()
  await show.selectOption('all')
  await expect(row(page, '04/03/2030').first()).toBeVisible()
})

test('an exam date must be after today (form and API)', async ({ page }) => {
  const d = new Date()
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  await page.getByRole('link', { name: 'Exam Sessions' }).click()
  await page.getByRole('button', { name: 'Add Session' }).click()
  await fill(page, { Course: 'CS101 - CS101 Examination', Date: today, 'Start time': '09:00', 'End time': '12:00' })
  await expect(page.getByRole('dialog').getByText('Date must be after today.')).toBeVisible()
  await page.getByRole('button', { name: 'Cancel' }).click()

  const token = await page.evaluate(async () => {
    const res = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: '{}' })
    return (await res.json()).accessToken
  })
  const courses = await (await page.request.get('/api/courses', { headers: { Authorization: `Bearer ${token}` } })).json()
  const res = await page.request.post('/api/sessions', {
    headers: { Authorization: `Bearer ${token}` },
    data: { courseId: courses[0].id, date: '2000-01-10', startTime: '09:00:00', endTime: '12:00:00' },
  })
  expect(res.status()).toBe(400)
  expect(JSON.stringify(await res.json())).toContain('The exam date must be after today.')
})

test('end time before start time is rejected', async ({ page }) => {
  await page.getByRole('link', { name: 'Exam Sessions' }).click()
  await page.getByRole('button', { name: 'Add Session' }).click()
  await fill(page, { Course: 'CS101 - CS101 Examination', Date: '2030-04-01', 'Start time': '12:00', 'End time': '09:00' })
  await expect(page.getByRole('dialog').getByText('End time must be after start time.')).toBeVisible()
})

test('session with rooms: add, add slot, duplicate slot, delete', async ({ page }) => {
  await page.getByRole('link', { name: 'Exam Sessions' }).click()
  await page.getByRole('button', { name: 'Add Session' }).click()
  await fill(page, { Course: 'CS101 - CS101 Examination', Date: '2030-04-01', 'Start time': '09:00', 'End time': '12:00' })
  const session = row(page, '01/04/2030')
  await expect(session).toContainText('9:00 AM - 12:00 PM')

  await session.getByRole('button', { name: 'Rooms' }).click()
  await page.getByRole('button', { name: 'Add Room slot' }).click()
  await fill(page, { Room: 'Room 3', 'Invigilators required': '2' })
  const panel = page.locator('.card', { hasText: 'Rooms for CS101' })
  await expect(panel.getByRole('row', { name: /Room 3/ })).toBeVisible()

  await page.getByRole('button', { name: 'Add Room slot' }).click()
  await fill(page, { Room: 'Room 3', 'Invigilators required': '1' })
  await expect(page.getByRole('dialog').getByText(/conflicts with existing data/)).toBeVisible()
  await page.getByRole('button', { name: 'Cancel' }).click()

  await remove(page, 'Room 3')
  await expect(panel.getByRole('row', { name: /Room 3/ })).toHaveCount(0)
  await remove(page, '01/04/2030')
  await expect(row(page, '01/04/2030')).toHaveCount(0)
})

test('unavailability: filter, add, edit, delete', async ({ page }) => {
  await page.getByRole('link', { name: 'Unavailability' }).click()
  await page.getByLabel('Show unavailability for').selectOption({ label: 'Usman Tariq' })
  await expect(row(page, '05/03/2030')).toContainText('Usman Tariq')
  await expect(page.getByRole('row')).toHaveCount(2)

  await page.getByLabel('Show unavailability for').selectOption({ label: 'All faculty' })
  await page.getByRole('button', { name: 'Add Unavailability' }).click()
  await fill(page, { 'Faculty member': 'Ali Raza', Date: '2030-04-01', From: '00:00', To: '23:59' })
  await expect(row(page, '01/04/2030')).toContainText('Ali Raza')
  await row(page, '01/04/2030').getByRole('button', { name: 'Edit' }).click()
  await fill(page, { From: '09:00', To: '12:00' })
  await expect(row(page, '01/04/2030')).toContainText('9:00 AM')
  await remove(page, '01/04/2030')
  await expect(row(page, '01/04/2030')).toHaveCount(0)
})
