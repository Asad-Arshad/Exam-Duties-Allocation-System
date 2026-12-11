import { defineConfig } from '@playwright/test'

// End-to-end tests start their OWN back end (port 5081) and web site (port 5174) against a fresh database,
// so they never touch the demo database or the servers you are working with (5080 / 5173).
// If either port is already in use the run stops instead of reusing whatever is there.
// Needs: .NET 8, SQL Server (E2E_SQL_SERVER, default localhost\SQLEXPRESS) and the API's user-secrets (Jwt:Key).
const API_PORT = 5081
const WEB_PORT = 5174
const sqlServer = process.env.E2E_SQL_SERVER ?? 'localhost\\SQLEXPRESS'

// One new database per run (set once here; the test workers inherit it). Global teardown drops it again.
process.env.E2E_DB ??= `edas_e2e_${Date.now()}`
if (!/^edas_e2e_\w+$/.test(process.env.E2E_DB)) throw new Error(`E2E_DB must start with "edas_e2e_" (got "${process.env.E2E_DB}"): tests write data.`)

export default defineConfig({
  testDir: './tests/e2e',
  globalTeardown: './tests/e2e/global-teardown.js',
  workers: 1, // tests share one database
  timeout: 30_000,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    channel: 'msedge',
    headless: true,
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: `dotnet run --project ../Backend/Edas.Api -c Release --no-launch-profile --urls http://localhost:${API_PORT}`,
      url: `http://localhost:${API_PORT}/health`,
      reuseExistingServer: false,
      timeout: 240_000,
      env: {
        ASPNETCORE_ENVIRONMENT: 'Development', // migrates and seeds the new database
        ConnectionStrings__Edas: `Server=${sqlServer};Database=${process.env.E2E_DB};Trusted_Connection=True;TrustServerCertificate=True`,
        Email__UseOutbox: 'true', // never send real mail, even if SMTP is configured in user-secrets
        Reminders__Enabled: 'false',
        RateLimit__LoginPerMinute: '1000', // the suite signs in far more often than a person would
      },
    },
    {
      command: `npx vite --port ${WEB_PORT} --strictPort`,
      url: `http://localhost:${WEB_PORT}`,
      reuseExistingServer: false,
      env: { EDAS_API_URL: `http://localhost:${API_PORT}` },
    },
  ],
})
