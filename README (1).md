# Mkulima MSmart 🌱
### AI-Powered Smart Farming, Crop Intelligence & Solar Drone Monitoring

**Mkulima MSmart** is an AI-powered agricultural monitoring and decision-support platform designed to help farmers understand the health of their farms, detect crop diseases early, assess plant recovery prospects, and identify crops and fruits that are ready for harvest.

The platform combines AI-powered image analysis, farm monitoring, a **solar-powered drone system**, and multilingual farmer notifications. Farmers can receive actionable information about individual plants and the overall condition of their farms, helping them make timely, informed decisions.

> **Vision:** Make smart, accessible, and sustainable agricultural intelligence available to farmers.

---

## Table of Contents

- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [Solar-Powered Drone System](#solar-powered-drone-system)
- [Farm Health and Plant Status](#farm-health-and-plant-status)
- [Harvest Readiness](#harvest-readiness)
- [Multilingual Support](#multilingual-support)
- [Notifications and Alerts](#notifications-and-alerts)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Roadmap](#roadmap)
- [Responsible AI and Limitations](#responsible-ai-and-limitations)
- [Project Vision](#project-vision)

---

## Key Features

### 1. AI-Powered Plant Disease Detection
- Analyze images of leaves, stems, fruits, and other visible plant parts.
- Identify possible crop diseases and visible symptoms.
- Estimate the severity of detected symptoms.
- Provide practical recommendations for treatment, prevention, and follow-up monitoring.

### 2. Plant Recovery Assessment
Mkulima MSmart assesses the observed condition of an affected plant and communicates its recovery outlook.

- Identify plants that may recover with appropriate care.
- Flag plants showing severe or potentially irreversible damage.
- Alert farmers when a plant is assessed as unlikely to recover.
- Recommend next steps, such as treatment, isolation, expert inspection, or removal.

Recovery assessments are decision-support estimates, not guarantees. Where evidence is uncertain, the system should request another image or recommend confirmation by an agricultural specialist.

### 3. Whole-Farm Health Monitoring
Farmers can view the condition of their farm from a central dashboard.

- Overall farm health summary.
- Number of healthy, affected, and critical plants.
- Plant health by crop type or farm section.
- Disease and risk distribution.
- Plant-level records and previous analysis results.
- Farm health trends over time.

### 4. Crop and Fruit Harvest Readiness
The system analyzes crop and fruit images to estimate maturity and harvest readiness.

- Identify produce that appears ready for harvest.
- Flag crops that are approaching maturity.
- Show produce that needs more time to mature.
- Notify farmers when harvesting is recommended.
- Track harvest readiness by crop and farm section.

Harvest recommendations should account for crop type and relevant maturity indicators. Image-based estimates may require farmer or agricultural-expert confirmation.

### 5. Solar-Powered Drone Monitoring
A solar-powered drone system is planned to support sustainable aerial farm monitoring.

- Capture aerial images of farms and crop sections.
- Support monitoring of larger farms and hard-to-reach areas.
- Help identify areas that may need closer inspection.
- Use solar energy as part of the drone's power system.
- Send captured imagery for AI analysis and farm-health reporting.

The final drone design will determine whether solar panels provide direct operating power, extend flight time, or recharge the battery between flights. Flight endurance and operating capability will depend on the hardware, payload, weather, and available sunlight.

### 6. Multilingual Farmer Experience
Mkulima MSmart is designed for farmers who speak different languages.

- Language selection for the farmer interface and notifications.
- Localized alerts and farming guidance.
- Expandable language support beyond English and Kiswahili.
- Language preferences saved to each farmer's profile.
- Architecture that allows additional languages to be added without redesigning the system.

Potential language options include English, Kiswahili, Kikuyu, Luo, Kalenjin, Luhya, Kamba, Somali, and other languages based on farmer needs and the quality of available translations.

### 7. Farmer Notifications and Alerts
Farmers receive timely alerts about important changes and recommended actions.

Examples:
- A possible crop disease has been detected.
- A plant needs immediate attention.
- A plant is assessed as unlikely to recover.
- Farm health has changed.
- A crop is approaching maturity.
- Fruit or crops appear ready for harvest.
- A follow-up inspection is recommended.

Notifications can be delivered through the farmer's selected supported channels, such as SMS and in-app notifications. Additional channels can be integrated as the project develops.

---

## How It Works

1. **Farmer and farm registration:** The farmer creates a profile, selects a preferred language, and registers their farm and crops.
2. **Farm data collection:** Images and relevant farm information are collected using the solar-powered drone and/or a mobile device.
3. **AI image analysis:** The AI analyzes the submitted images for visible disease symptoms, plant condition, and crop maturity.
4. **Plant assessment:** The system records the plant's health status, severity, and estimated recovery outlook.
5. **Farm dashboard update:** Individual results are organized into a view of the overall farm condition.
6. **Harvest assessment:** The system identifies produce that may be approaching or ready for harvest.
7. **Farmer alerts:** Relevant notifications and recommendations are sent in the farmer's selected language.
8. **Follow-up monitoring:** New images and observations can be compared with previous records to monitor changes.

---

## Solar-Powered Drone System

The drone is intended to make farm monitoring more sustainable and efficient by incorporating solar energy into its power design.

**Planned capabilities**
- Aerial crop and field image capture.
- Repeat monitoring of selected farm areas.
- Image collection for disease and crop-maturity analysis.
- Solar-assisted energy generation and battery charging, subject to the final hardware design.
- Transfer of collected images to the Mkulima MSmart analysis platform.

**Important engineering consideration:** Solar panels on a drone do not automatically make it capable of continuous solar flight. The drone's solar system, battery, motors, payload, and energy consumption must be engineered and tested together.

---

## Farm Health and Plant Status

The dashboard will present clear, easy-to-understand plant and farm statuses.

| Status | Meaning | Suggested action |
|---|---|---|
| Healthy | No significant issue detected in the latest assessment | Continue normal monitoring |
| Needs Attention | Symptoms or risk indicators have been detected | Inspect and follow recommendations |
| Critical | Severe symptoms or damage detected | Take prompt action and consider expert review |
| Recovery Unlikely | Available evidence suggests the plant may not recover | Confirm the assessment and consider recommended next steps |

The system should show the date of the latest assessment and retain previous results so farmers can see whether a plant is improving or deteriorating.

---

## Harvest Readiness

Each supported crop can have its own maturity indicators and harvest guidance.

| Harvest status | Meaning |
|---|---|
| Growing | The produce is still developing |
| Approaching Maturity | The produce may be nearing harvest time |
| Ready for Harvest | Available indicators suggest it is ready to harvest |
| Needs Inspection | The image or evidence is not sufficient for a reliable estimate |

The system should avoid applying one maturity rule to every crop. Detection models and recommendations need to be adapted and validated for each supported crop and fruit type.

---

## Multilingual Support

Mkulima MSmart aims to make agricultural information accessible to farmers in the language they understand best.

The language system should be configurable and expandable. English and Kiswahili can be initial interface languages, while other languages can be added based on translation quality, local demand, and testing with farmers.

**Potential languages**
- English
- Kiswahili
- Kikuyu
- Dholuo (Luo)
- Kalenjin
- Luhya
- Kamba
- Somali
- Other locally requested languages

Language support should cover dashboard labels, SMS alerts, notifications, and farming recommendations where verified translations are available. AI-generated translations should be reviewed for agricultural accuracy, especially for disease names and treatment instructions.

---

## Technology Stack

The project builds on the existing DroneVerse technical foundation, with the product identity and capabilities evolving into Mkulima MSmart.

| Technology | Intended role |
|---|---|
| Python | AI and backend development |
| FastAPI | Backend API services |
| Google Gemini | AI-assisted image analysis |
| Next.js | Web application and farmer dashboard |
| TypeScript | Frontend development |
| Supabase | Database, authentication, and data storage |
| Google Earth Engine | Potential geospatial and satellite-data analysis |
| Africa's Talking | Planned SMS notifications |
| Computer Vision | Plant disease, plant condition, and maturity analysis |
| Solar-powered UAV hardware | Aerial farm image collection |

Some integrations and capabilities are planned and may not yet be implemented. The final stack will depend on development and hardware testing.

---

## System Architecture

Mkulima MSmart is organized into connected components:

- **Farmer Interface:** Farm dashboard, plant records, harvest information, language settings, and alerts.
- **Backend API:** Handles authentication, farm records, analysis requests, and communication between services.
- **AI Analysis Engine:** Processes images and returns disease, severity, recovery, and maturity assessments.
- **Farm Monitoring Module:** Organizes plant-level results into farm-level health information.
- **Drone Data Module:** Receives and organizes images collected by the solar-powered drone.
- **Notification Service:** Sends relevant alerts through supported channels and in the farmer's selected language.
- **Database:** Stores farmer profiles, farms, crops, plant records, analysis history, and notifications.
- **Geospatial Module:** Supports future farm mapping and location-based monitoring.

---

## Project Structure

```text
mkulima-msmart/
├── frontend/                 # React + Vite farmer dashboard (and serve.mjs production server)
├── backend/
│   ├── api/                  # Fastify API
│   ├── analysis/             # FastAPI crop-analysis service (Python)
│   └── bridge/               # Drone bridge (DroneDriver: SimDriver, MavlinkDriver)
├── packages/
│   └── shared/               # Shared TypeScript types and zod schemas
├── docker/
│   ├── frontend.Dockerfile   # Production image for the web frontend
│   └── docker-compose.yml    # Local Postgres/PostGIS + MinIO
├── docs/                     # Project documentation
├── scripts/                  # Dev and tooling scripts
├── serve.js                  # Host entry point (`node serve.js`) for the built frontend
├── .env.example
└── package.json              # pnpm workspace root
```

---

## Getting Started

### Prerequisites
- Python 3.10 or later (use the version specified by the backend project if different).
- Node.js and npm.
- Git.
- Supabase project credentials, if using Supabase.
- Google AI API credentials, if using Gemini.

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd mkulima-msmart
```

### 2. Backend setup

```bash
cd backend/analysis
python -m venv .venv
```

Activate the virtual environment:

**Windows PowerShell**
```powershell
.venv\Scripts\Activate.ps1
```

**macOS / Linux**
```bash
source .venv/bin/activate
```

Install the backend dependencies using the project's dependency file. For example, if it uses `requirements.txt`:

```bash
pip install -r requirements.txt
```

Start the API using the project's configured entry point. For a typical FastAPI application:

```bash
uvicorn main:app --reload
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local development URL printed by Next.js in your terminal.

> Commands may need adjustment to match the repository's actual package scripts and backend entry point.

---

## Roadmap

- [ ] Finalize the Mkulima MSmart product architecture.
- [ ] Update the existing DroneVerse branding and documentation.
- [ ] Build farmer registration and farm management.
- [ ] Develop the farm-health dashboard.
- [ ] Add plant-level health history and recovery assessments.
- [ ] Develop crop and fruit harvest-readiness analysis.
- [ ] Implement farmer alerts and notification preferences.
- [ ] Add configurable multilingual interface and notification templates.
- [ ] Integrate and test the solar-powered drone hardware.
- [ ] Add GPS-based farm sections and affected-plant locations.
- [ ] Explore satellite and weather-data integration.
- [ ] Validate AI results with agricultural specialists and real farm data.

---

## Responsible AI and Limitations

Mkulima MSmart is a decision-support platform. AI results are estimates based on the images and information available to the system.

- Image quality, lighting, camera angle, and crop variety can affect results.
- A disease prediction is not a confirmed laboratory diagnosis.
- A recovery assessment cannot guarantee that a plant will or will not survive.
- Harvest-readiness predictions should be validated for each crop.
- Farmers should be encouraged to seek qualified agricultural advice for serious cases.
- Drone operations must follow applicable aviation, privacy, and safety requirements.
- Translations of important agricultural instructions should be checked for accuracy.

---

## Project Vision

We envision a future where farmers can understand the health of every section of their farm, receive timely alerts in a language they understand, know when crops need attention, and make better harvesting decisions.

**Mkulima MSmart — Smart Farming. Sustainable Technology. Better Harvests.** 🌱
