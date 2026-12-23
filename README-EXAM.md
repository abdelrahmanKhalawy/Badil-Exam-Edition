# Badil Exam Edition

A reduced practical-exam version of Badil built on the repository's existing ASP.NET Core backend and a new React frontend. The MVP keeps the core industrial-material marketplace workflow and removes the need to demo the full platform.

## What is included

- Register / Login using the existing ASP.NET Core Identity + JWT implementation.
- Browse available waste-material listings, search and filter by material category.
- Create, update and delete your own listings.
- Send a purchase request with requested quantity, total offer, optional message and sample flag.
- View incoming and outgoing requests; the seller can accept or reject pending requests.
- SQL Server persistence through the existing EF Core `AppDbContext`.

AI matching, payment processing, delivery, messaging, notifications, map views, analytics, verification, disputes and admin workflows are not part of this exam MVP. No real payment is taken.

## Tech stack

- Frontend: React 18 + Vite
- Backend: existing ASP.NET Core 8 Web API + Identity + JWT
- Database: SQL Server / SQL Server LocalDB
- ORM: Entity Framework Core 8

## Requirements on Windows

1. .NET 8 SDK.
2. Node.js 20 or newer and npm.
3. SQL Server LocalDB (commonly installed with Visual Studio / SQL Server Express), or update the API connection string to a SQL Server instance you already use.

The existing SQL Server schema is retained so the original migrations remain usable, while the exam workflow uses only the Identity users, waste listings and transactions tables. The default connection string is in `Badil.API/appsettings.json`:

```text
Server=(localdb)\mssqllocaldb;Database=BadilDb;Trusted_Connection=True;MultipleActiveResultSets=true
```

## Run the app

Open two terminals from the repository root.

### Terminal 1 — API + database

```powershell
cd Badil.API
dotnet restore
dotnet run --launch-profile http
```

The API listens at `http://localhost:5269`. Swagger is available at `http://localhost:5269/swagger`. The API startup applies EF migrations and seeds demo users/listings.

### Terminal 2 — React frontend

```powershell
cd Badil.Web
copy .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend API URL can be changed in `Badil.Web/.env` via `VITE_API_BASE_URL`. Restart Vite after changing the `.env` file.

## Demo accounts

These are created by the existing database seeder on a fresh database:

| Account | Email | Password |
|---|---|---|
| Factory One | `factory1@example.com` | `Factory@123` |
| Factory Two | `factory2@example.com` | `Factory@123` |

Factory Two owns a seeded `Recycled PET Flakes` listing, and Factory One owns a `Corrugated Cardboard` listing. Use Factory One to request PET from Factory Two, then sign in as Factory Two and accept/reject the incoming request.

## Main API endpoints used by React

Authentication continues to use the original endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`

The React MVP uses the small controller added for the reduced scope:

- `GET /api/mvp/categories`
- `GET /api/mvp/listings`
- `GET /api/mvp/listings/mine`
- `POST /api/mvp/listings`
- `PUT /api/mvp/listings/{id}`
- `DELETE /api/mvp/listings/{id}`
- `GET /api/mvp/requests?scope=incoming|outgoing`
- `POST /api/mvp/requests`
- `PATCH /api/mvp/requests/{id}/decision`

## Database changes made for the MVP

The existing `WasteListing`, `Transaction`, `AppUser` and `AppDbContext` models are reused. A small EF migration (`20261205120000_ExamMvpMarketplace`) adds request quantity, message and a separate Pending / Accepted / Rejected request status to Transactions. It also changes the Listing-to-Transactions relationship from one-to-one to one-to-many, so a listing can receive more than one request. The normal API startup applies this migration automatically.

## Important scope / limitations

- This is a classroom MVP, not a production trading or payment platform.
- `SuggestedPrice` is displayed as EGP per kg; the request form stores the buyer's total EGP offer in `AgreedPrice`.
- Accepting a request reduces the listing's available quantity. When quantity reaches zero, the listing is marked Sold.
- Rejected requests remain in the request history; sellers can still receive other requests for the remaining quantity.
- The original API project and its existing modules remain in the solution. The React app uses only the reduced `/api/mvp/*` surface plus the original authentication endpoints.

## Build and test commands

Run these once from the repository root after installing the prerequisites:

```powershell
dotnet restore
dotnet build Badil-Platform.sln
dotnet test Badil-Platform.sln
cd Badil.Web
npm install
npm run build
```

## Verify the end-to-end workflow

After both services are running, execute this PowerShell smoke test from the repository root:

```powershell
.\scripts\Verify-Badil-Exam.ps1
```

It logs in with both seeded factories, creates a 1 kg request for the seeded PET listing, accepts it as the seller, and verifies that the buyer sees the persisted Accepted status. It changes the demo database by accepting that 1 kg request.

## Validation status of this packaged copy

The frontend JSX was transpiled and its emitted JavaScript passed Node syntax checks. Package JSON and all .NET project XML files were parsed, and the React-to-API route contract was checked statically. A full .NET build, Vite production build, SQL Server migration, and browser/API end-to-end run were **not executed in the packaging environment** because it had no .NET SDK, no npm dependency cache, and no reachable package registry. Run the commands above on the target Windows machine before the exam; do not treat static checks as a substitute for that runtime test.

## Troubleshooting

- **API cannot connect to SQL Server:** confirm LocalDB is installed/running, or update `DefaultConnection` in `Badil.API/appsettings.json`.
- **Browser says the API is unreachable:** start the API using the `http` launch profile and verify `http://localhost:5269/health`.
- **CORS error:** keep Vite on `http://localhost:5173`; that origin is already allowed in `Badil.API/Program.cs`.
- **A demo account cannot sign in:** the seeder runs only after the database is created/migrated. Check the API startup log for migration/seeding errors.
- **React dependency install fails:** confirm Node/npm internet access, then rerun `npm install` inside `Badil.Web`.
