# Instructions for AI assistants working on Mkulima MSmart

Mkulima MSmart is an agricultural monitoring and crop-intelligence platform. Read `docs/MKULIMA_MSMART_MVP_SETUP.md`, `docs/HANDOFF.md` and relevant architecture/safety docs before making substantial changes.

## Rules
- Work on one task at a time and keep changes scoped.
- Never print, log, commit or paste `.env` contents or API keys.
- Never bypass `DroneDriver`, pre-flight, geofence, battery reserve or return-to-home safety controls.
- Any simulated drone telemetry or sample farm data must be labelled as simulated/sample.
- AI output is a preliminary visual assessment, not a confirmed diagnosis or guaranteed recovery/harvest prediction.
- Do not invent recovery percentages, treatment chemical recipes, pesticide rates, harvest dates or yields.
- Solar power and flight endurance claims must remain unverified until tested on actual hardware.
- Put shared types in `packages/shared`; validate external input with zod.
- Avoid new dependencies unless their purpose is justified.
- If a change affects flight safety or real hardware, stop and ask for human approval.

## After each task
Run the relevant tests, type checks and build; record meaningful progress in `docs/HANDOFF.md`. Suggest a commit message, but do not push unless explicitly asked.
