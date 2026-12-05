# Mkulima MSmart — MVP setup

This repository is the first software milestone for Mkulima MSmart, adapted from the supplied DroneVerse codebase. The web app retains the existing authentication, farm/field management, mission planning, fleet and telemetry foundations. The first Mkulima features add a farmer dashboard and Gemini-powered crop-image assessment.

## Requirements

- Node.js 20.12 or later
- pnpm 12.21.0 (the version pinned by the workspace)
- Python 3.10 or later
- A PostgreSQL database with PostGIS if using the existing farm, field, account and drone API
- A Google Gemini API key for live image analysis

## Install

From the repository root in PowerShell:

```powershell
pnpm install
Copy-Item .env.example .env
```

Configure `DATABASE_URL` and the database settings in the root `.env` for the existing API. Apply migrations using the project's migration script:

```powershell
pnpm db:migrate
```

Install the Python analysis-service dependencies:

```powershell
py -3 -m venv backend/analysis/.venv
.\apps\analysis\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -e ".\apps\analysis[dev]"
```

Configure the AI service:

```powershell
Copy-Item backend/analysis/.env.example backend/analysis/.env
notepad backend/analysis/.env
```

Add your Gemini API key to `backend/analysis/.env`. Do not commit this file.

## Run locally

Start the API, analysis service and web app from the repository root:

```powershell
pnpm dev
```

The development launcher starts the web app, application API, crop-analysis service and drone bridge. If you prefer separate terminals, use:

```powershell
pnpm --filter @droneverse/api dev
pnpm --filter @droneverse/analysis dev
pnpm --filter @droneverse/bridge dev
pnpm --filter @droneverse/web dev
```

The Vite development server proxies `/api` to the existing application API and `/analysis` to the FastAPI analysis service on port 8000.

## First milestone features

- Mkulima MSmart farmer dashboard
- Existing account registration and login
- Existing farm and field management
- Crop image upload (JPEG, PNG, WebP; 10 MB maximum)
- Gemini-based preliminary visual assessment
- Visible symptoms and qualitative severity
- Qualitative recovery outlook (no invented recovery percentage)
- Harvest readiness estimate where visible crop maturity cues allow it
- Safe next-step guidance and explicit expert-confirmation notice
- Recent scan history saved locally in the current browser
- Existing drone fleet, mission planning, pre-flight and telemetry foundations

## Important implementation notes

- Crop assessment is AI decision support, not a confirmed diagnosis.
- Recovery is qualitative; the model must not promise recovery or invent a percentage.
- Harvest readiness must be marked unknown if crop-specific maturity cues are not visible.
- Assessment history currently uses browser local storage. It is not yet synced between devices or users.
- The solar-powered drone remains a hardware integration project. No flight endurance or solar charging claim is validated by this software milestone.
- Multilingual farmer workflows, SMS/USSD delivery, persistent crop records, geospatial/satellite layers and calibrated agronomic models remain future milestones.

## Health checks

With the analysis service running:

```powershell
Invoke-RestMethod http://localhost:8000/health
Invoke-RestMethod http://localhost:8000/ai/status
```

The AI status endpoint should report `ready` after the Gemini API key is configured.
