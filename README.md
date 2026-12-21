# Exam Duties Allocation System (EDAS)

Software Construction CEP, Bahria University Karachi Campus (BSE-5B, Fall 2026).
Assigns teachers and staff to exam invigilation duties for an existing exam schedule.

## Repository layout
| Folder | Contents |
|---|---|
| `Backend/` | ASP.NET Core 8 API (C#, MVC controllers returning JSON), EF Core + Microsoft SQL Server, JWT auth, SignalR, email duty reminders, xUnit tests |
| `frontend/` | React 18 + Vite + React-Bootstrap web app (admin and faculty screens, leave requests with live notifications), Playwright browser tests |

## Run the back end
Requirements: .NET 8 SDK, SQL Server Express (instance `localhost\SQLEXPRESS`, Windows Authentication).
Optional: SQL Server Management Studio (SSMS) to look at the data.

```bash
cd Backend
dotnet tool restore

# First time only: settings are stored outside the repository (user-secrets), never in a commit.
cd Edas.Api
dotnet user-secrets set "ConnectionStrings:Edas" "Server=localhost\SQLEXPRESS;Database=edas;Trusted_Connection=True;TrustServerCertificate=True"
dotnet user-secrets set "Jwt:Key" "<at least 32 random characters>"
cd ..

# Start the API (in Development it creates the database, tables and sample data on first start)
dotnet run --project Edas.Api --launch-profile http   # http://localhost:5080
```

Sample logins (Development sample data only): `admin@edas.test` / `Admin@123` (admin), `ali@edas.test` / `Faculty@123` (faculty).

The full list of settings (email, reminders, production environment variables) is in `Backend/SECURITY.md` and `Backend/README.md`.

### View the database in SSMS
1. Open SSMS → **Connect** → Server name `localhost\SQLEXPRESS`, Authentication **Windows Authentication**.
2. Tick **Trust server certificate** (Connection Security) and connect.
3. Expand **Databases → edas → Tables**; right-click a table → **Select Top 1000 Rows**.

> Exam sessions that were used in a roster are soft-deleted: they stay in `ExamSessions` with `IsDeleted = 1`
> and are hidden from the app. Unused sessions are removed completely.

## Run the front end
Requirements: Node.js 20+. Keep the API running.

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173 (forwards /api and /hubs to the API on port 5080)
```

## Run everything with Docker (one command)
Requirements: Docker Desktop. Nothing else needs to be installed: SQL Server, the API and the website run in containers.

```bash
# First time only: create your own settings file from the template (never commit .env)
copy .env.example .env          # macOS/Linux: cp .env.example .env
# Edit .env: SA_PASSWORD = a strong password (8+ characters with upper, lower case and a number),
#            JWT_KEY     = at least 32 random characters

docker compose up --build -d    # builds the images and starts edas-db, edas-api and edas-web
docker compose ps               # all three should be "running" (the API waits until SQL Server is healthy)
```

Open **http://localhost:8080** (use `localhost`, not the computer's IP address) and sign in with the sample logins above.
The API runs in Development mode inside Docker, so it creates the database and the sample data on first start,
and emails go to the development outbox; no real email is sent.

| Container | What it is | Port on your computer |
|---|---|---|
| `edas-web` | nginx serving the React build; forwards `/api` and `/hubs` (SignalR) to the API | 8080 |
| `edas-api` | ASP.NET Core API | (internal only) |
| `edas-db` | SQL Server 2022 Express, data kept in the `edas-sql-data` volume | 1433 |

```bash
docker compose logs -f api      # follow the API log
docker compose down             # stop (the data stays)
docker compose down -v          # stop and delete the database volume (fresh sample data next time)
```

If SQL Server is already installed and listening on port 1433, change `"1433:1433"` to `"14333:1433"` in `docker-compose.yml`.

## Continuous integration
Every push and pull request runs `.github/workflows/ci.yml` on GitHub Actions: **Backend Build and Test**
(`dotnet build -c Release` + `dotnet test`) and **Frontend Lint and Build** (`npm run lint` + `npm run build`).
`main` accepts a pull request only when both are green. After a merge to `main`, a third job builds both Docker images.

## Test
- Website, step by step: `frontend/MANUAL-TESTING.txt`.
- API in Postman: import `Backend/postman/EDAS.postman_collection.json`, run **Auth → Login (admin)** first; step by step: `Backend/MANUAL-TESTING.txt`.
- Automatic:
  - `dotnet test` inside `Backend` (unit tests, no database needed)
  - `bash Backend/scripts/smoke.sh` (API running; end-to-end API checks). Run these against a separate test database, never the demo database `edas`.
  - `npm run test:e2e` inside `frontend` (browser tests in Microsoft Edge). Nothing needs to be running: it starts its own API on port 5081 and site on 5174
    with a new `edas_e2e_<time>` database, sends no real email, and drops the database at the end (`E2E_KEEP_DB=1` keeps it).
    Ports 5081 and 5174 must be free. Other SQL Server: set `E2E_SQL_SERVER`.

## API notes
- Base URL `http://localhost:5080/api`; send `Authorization: Bearer <accessToken>`.
- Access token lasts 15 minutes; call `POST /api/auth/refresh` with the refresh token (single use, 7 days).
- Live updates: SignalR hub `/hubs/notifications` (pass `?access_token=<token>`), event `DutiesRevised`.
- Requirement-to-code map and design notes: `Backend/VIVA.md`.

## Contributing
- `main` is protected: every change goes through a branch and a Pull Request, and is merged only after review.
- Start each task from the latest `main`: `git checkout main`, `git pull`, `git checkout -b <branch-name>`.
- One task per branch and per Pull Request; meaningful commit messages.

## Security
- `appsettings.json` contains no secrets. Connection strings, the JWT key and email passwords come from
  `dotnet user-secrets` (development) or environment variables (production). See `Backend/SECURITY.md`.
- Never commit passwords, keys or `.env` files.

## Change from the proposal
The proposal planned MySQL. The project now uses **Microsoft SQL Server** (EF Core SQL Server provider);
the switch and its reasons are recorded in `Backend/PROGRESS.md` and `Backend/VIVA.md`.
