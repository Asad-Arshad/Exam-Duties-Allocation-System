import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { ADMIN, login, toast } from './helpers'

const FATIMA = { email: 'fatima@edas.test', password: 'Faculty@123' }

test('full roster workflow with live notification', async ({ page, browser }) => {
  test.setTimeout(90_000)
  const rows = page.locator('.tab-pane.active tbody tr')
  const dutyRow = (...texts) => texts.reduce((loc, t) => loc.filter({ hasText: t }), rows)
  const alert = page.locator('.alert')

  await test.step('generate a draft', async () => {
    await login(page, ADMIN)
    await page.getByRole('link', { name: 'Roster' }).click()
    await page.getByRole('button', { name: 'Generate draft' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Generate' }).click()
    await expect(alert).toContainText(/27 duties assigned, 1 vacancy /)
    await page.getByRole('button', { name: 'Table view' }).click()
    await expect(rows).toHaveCount(27)
  })

  await test.step('filter by faculty, date and room', async () => {
    await page.getByLabel('Faculty member').selectOption({ label: 'Ali Raza' })
    await expect(rows).toHaveCount(3)
    await page.getByLabel('Faculty member').selectOption({ label: 'All faculty' })
    await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2030-03-04')
    await expect(rows).toHaveCount(8)
    await page.getByRole('textbox', { name: 'Date', exact: true }).fill('')
    await page.getByLabel('Room').selectOption({ label: 'Main Hall' })
    await expect(rows).toHaveCount(8)
    await page.getByLabel('Room').selectOption({ label: 'All rooms' })
    await expect(rows).toHaveCount(27)
  })

  await test.step('workload and vacancies', async () => {
    await page.getByRole('tab', { name: 'Workload' }).click()
    await expect(dutyRow('Hina Malik')).toContainText(/1\s*3/)
    await page.getByRole('tab', { name: 'Vacancies' }).click()
    await expect(dutyRow('PH101', 'Main Hall')).toContainText('4')
  })

  await test.step('a clashing replacement shows the rule', async () => {
    await page.getByRole('tab', { name: 'Roster' }).click()
    await dutyRow('CS102', 'Ali Raza').getByRole('button', { name: 'Replace' }).click()
    await page.getByLabel('New faculty member').selectOption({ label: 'Fatima Noor' })
    await page.getByRole('dialog').getByRole('button', { name: 'Replace' }).click()
    await expect(page.getByRole('dialog')).toContainText('already has an overlapping duty')
    await page.getByRole('button', { name: 'Cancel' }).click()
  })

  await test.step('a valid replacement changes the draft and is audited', async () => {
    await dutyRow('EN102', 'Fatima Noor').getByRole('button', { name: 'Replace' }).click()
    await page.getByLabel('New faculty member').selectOption({ label: 'Hamza Iqbal' })
    await page.getByRole('dialog').getByRole('button', { name: 'Replace' }).click()
    await expect(alert).toContainText('Invigilator replaced in the draft.')
    await expect(dutyRow('EN102', 'Hamza Iqbal')).toBeVisible()
    await page.getByRole('tab', { name: 'Audit trail' }).click()
    await expect(page.getByTestId('audit-entry').filter({ hasText: 'Replace' }).filter({ hasText: 'Fatima Noor' }).filter({ hasText: 'Hamza Iqbal' }).first()).toBeVisible()
  })

  await test.step('export CSV', async () => {
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export CSV' }).click()])
    expect(download.suggestedFilename()).toMatch(/^roster-v\d+\.csv$/)
  })

  await test.step('publish with a vacancy warning', async () => {
    await page.getByRole('button', { name: 'Publish' }).click()
    await expect(page.getByRole('dialog')).toContainText('still short')
    await page.getByRole('dialog').getByRole('button', { name: 'Publish' }).click()
    await expect(alert).toContainText(/Published as version \d+\. Warning: 1 slot/)
    await expect(page.getByRole('button', { name: 'Publish' })).toHaveCount(0)
  })

  const faculty = await (await browser.newContext()).newPage()
  await test.step('faculty see only their published duties', async () => {
    await login(faculty, FATIMA)
    await expect(faculty.getByTestId('duty-card')).toHaveCount(2)
  })

  await test.step('print shows only the duty sheet', async () => {
    for (const [who, detail] of [[page, /Roster version \d+ \(Published\)/], [faculty, /Fatima Noor · Upcoming duties/]]) {
      const heading = who.getByRole('heading', { name: 'EDAS Duty Sheet' })
      await expect(heading).toBeHidden()
      await who.emulateMedia({ media: 'print' })
      await expect(heading).toBeVisible()
      await expect(who.locator('.print-heading')).toContainText(detail)
      await expect(who.locator('.sidebar')).toBeHidden()
      await expect(who.getByRole('button', { name: 'Print' })).toBeHidden()
      await who.emulateMedia({ media: 'screen' })
    }
  })

  await test.step('changing the published roster creates a new version and notifies faculty live', async () => {
    await page.getByRole('tab', { name: 'Roster' }).click()
    await dutyRow('EN102', 'Hamza Iqbal').getByRole('button', { name: 'Replace' }).click()
    await page.getByLabel('New faculty member').selectOption({ label: 'Fatima Noor' })
    await page.getByRole('dialog').getByRole('button', { name: 'Replace' }).click()
    await expect(alert).toContainText(/version \d+ created/)
    await expect(toast(faculty, 'changed your duties')).toBeVisible()
    await expect(faculty.getByTestId('duty-card')).toHaveCount(3)
  })

  await test.step('older published versions are read only', async () => {
    const versions = page.getByLabel('Version')
    await versions.selectOption({ index: (await versions.locator('option').count()) - 2 })
    await expect(page.getByText('older published version - read only')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Replace' })).toHaveCount(0)
  })

  await test.step('faculty download upcoming duties as a calendar file', async () => {
    const [download] = await Promise.all([faculty.waitForEvent('download'), faculty.getByRole('button', { name: 'Add to calendar' }).click()])
    expect(download.suggestedFilename()).toBe('my-duties.ics')
    const text = readFileSync(await download.path(), 'utf8')
    expect(text).toMatch(/^BEGIN:VCALENDAR\r\n/)
    expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(3)
    expect(text).toMatch(/DTSTART:2030030\dT\d{6}Z/)
  })
})
