import { execFileSync } from 'node:child_process'

// Drops the database this run created (see playwright.config.js). Set E2E_KEEP_DB=1 to keep it for debugging.
export default function globalTeardown() {
  const db = process.env.E2E_DB
  if (!db || !/^edas_e2e_\w+$/.test(db)) return // never drop anything that is not an e2e database
  if (process.env.E2E_KEEP_DB === '1') {
    console.log(`Kept test database ${db}.`)
    return
  }
  const server = process.env.E2E_SQL_SERVER ?? 'localhost\\SQLEXPRESS'
  const sql = `IF DB_ID(N'${db}') IS NOT NULL BEGIN ALTER DATABASE [${db}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [${db}]; END`
  try {
    execFileSync('sqlcmd', ['-S', server, '-E', '-b', '-Q', sql], { stdio: 'pipe' })
  } catch {
    console.warn(`Could not drop test database ${db}; drop it in SSMS when convenient.`)
  }
}
