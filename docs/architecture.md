# Architecture

See `MKULIMA_MSMART_MVP_SETUP.md` for local setup and current MVP scope. Summary:

- `frontend` (React) talks REST + WebSocket to `backend/api` (Fastify).
- `backend/api` talks to the Drone Bridge over WebSocket. The web app calls `backend/analysis` (FastAPI) through the `/analysis` development proxy for crop-image assessments.
- `backend/bridge` runs near the drone and speaks to it only through the `DroneDriver` interface (`SimDriver`, `MavlinkDriver`).
- Data: Postgres + PostGIS, object storage (MinIO locally).
- `packages/shared` holds types and zod schemas used by every TypeScript app.
