# Badil — Industrial Materials Marketplace (Exam Edition)

Badil is a B2B circular-economy marketplace that enables factories to list reusable industrial by-products, discover available materials from other factories, and negotiate purchase requests.

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite 5, Vanilla CSS (`Badil.Web`) |
| **Backend** | ASP.NET Core 8 Web API, MediatR, FluentValidation, AutoMapper, Identity + JWT (`Badil.API`, `Badil.Application`, `Badil.Domain`, `Badil.Infrastructure`) |
| **Database** | SQL Server / SQL Server LocalDB (EF Core 8 migrations) |

## Architecture & Project Structure

```text
Badil-Exam-Edition/
├── Badil.Domain/           # Core entities, enums, and audit interfaces
├── Badil.Application/      # Auth CQRS commands/queries, DTOs, validators, AutoMapper profile
├── Badil.Infrastructure/   # EF Core AppDbContext, configurations, migrations, JWT service, demo seeder
├── Badil.API/              # REST controllers (AuthController, ExamMvpController), Swagger, CORS, Program.cs
├── Badil.Web/              # Modular React + Vite frontend
│   ├── src/
│   │   ├── components/     # Sidebar, ListingCard, ListingModals, UiPrimitives
│   │   ├── pages/          # AuthScreen, MarketplacePage, MyListingsPage, RequestsPage
│   │   ├── services/       # Centralized fetch + JWT API client
│   │   └── utils/          # Constants, formatters, session helpers
│   └── vercel.json         # SPA rewrite rules for Vercel
├── Start-Badil-Exam.bat    # One-click local launcher for Windows
└── scripts/
    └── Verify-Badil-Exam.ps1  # End-to-end API smoke test
```

## Core Features

- **Authentication**: Factory registration & login backed by ASP.NET Core Identity + JWT Bearer tokens.
- **Marketplace**: Browse available industrial waste listings with live search and category filtering.
- **Inventory Management**: Create, edit, and delete your own factory's listings with real-time quantity tracking.
- **Purchase Requests**: Submit purchase offers (with requested quantity, total EGP offer, optional message, and sample flag); sellers can accept or reject incoming requests, automatically updating remaining stock and marking depleted listings as `Sold`.

## Local Quick Start (Windows)

### Prerequisites
- .NET 8 SDK
- Node.js 20+
- SQL Server LocalDB (`sqllocaldb start mssqllocaldb`)

### Option 1 — One-Click Launcher
Double-click `Start-Badil-Exam.bat` from the repository root.

### Option 2 — Manual Run
```powershell
# Terminal 1 — Backend API (applies EF migrations & seeds demo data on startup)
cd Badil.API
dotnet run --launch-profile http

# Terminal 2 — React Frontend
cd Badil.Web
copy .env.example .env
npm install
npm run dev
```

- **Frontend:** `http://localhost:5173`
- **API & Swagger:** `http://localhost:5269/swagger`
- **Health check:** `http://localhost:5269/health`

### Demo Accounts (Seeded Automatically)

| Account | Email | Password | Seeded Listing |
|---|---|---|---|
| Factory One (Ali Ahmed) | `factory1@example.com` | `Factory@123` | Corrugated Cardboard (1,200 kg) |
| Factory Two (Sara Kamal) | `factory2@example.com` | `Factory@123` | Recycled PET Flakes (750 kg) |

## Deployment (MonsterASP + Vercel)

### Backend — MonsterASP.net (.NET 8 + SQL Server)
1. Create an ASP.NET Core 8 site and SQL Server database on [monsterasp.net](https://www.monsterasp.net).
2. Copy `Badil.API/appsettings.Production.example.json` to `Badil.API/appsettings.Production.json` (git-ignored) and fill in your MonsterASP SQL Server connection string, strong JWT key, and Vercel URL in `Cors:AllowedOrigins`.
3. Publish `Badil.API` (`dotnet publish Badil.API/Badil.API.csproj -c Release`) and upload to MonsterASP via Web Deploy / FTP.
4. On first startup, EF Core automatically applies all migrations and seeds the two demo factory accounts.

### Frontend — Vercel (React + Vite)
1. Import this GitHub repository on [vercel.com](https://vercel.com).
2. Set **Root Directory** to `Badil.Web`.
3. Add environment variable:
   - `VITE_API_BASE_URL` = `https://<your-monsterasp-domain>/api`
4. Deploy — Vercel serves the React app over HTTPS with automatic deploys on push.

For detailed exam scope and API routes, see [README-EXAM.md](README-EXAM.md).
