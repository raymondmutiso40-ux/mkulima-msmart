# Architecture

See `MKULIMA_MSMART_MVP_SETUP.md` for local setup and current MVP scope. Summary:

- `apps/web` (React) talks REST + WebSocket to `apps/api` (Fastify).
- `apps/api` talks to the Drone Bridge over WebSocket. The web app calls `apps/analysis` (FastAPI) through the `/analysis` development proxy for crop-image assessments.
- `apps/bridge` runs near the drone and speaks to it only through the `DroneDriver` interface (`SimDriver`, `MavlinkDriver`).
- Data: Postgres + PostGIS, object storage (MinIO locally).
- `packages/shared` holds types and zod schemas used by every TypeScript app.
