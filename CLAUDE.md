# Mkulima MSmart — development rules

Mkulima MSmart is an AI-assisted farm monitoring and crop intelligence platform. The existing codebase includes a React web app, Fastify API, FastAPI crop-analysis service, drone bridge and simulated flight workflow.

1. Work one phase at a time. Keep changes scoped and explain the files being changed.
2. Preserve the `DroneDriver` abstraction. UI and API code must not talk directly to a specific flight controller.
3. Safety code must have tests. Never bypass geofence, battery reserve, return-to-home or pre-flight gates.
4. Never add real-hardware arm, takeoff or spraying commands without a pre-flight gate and explicit human action.
5. Clearly label simulated telemetry and demo/sample data.
6. Keep API keys and passwords in local `.env` files. Never commit secrets or paste them into chat.
7. AI crop assessments are preliminary decision support. Do not describe suspected disease as confirmed, invent recovery percentages, or promise harvest dates.
8. Keep solar-drone endurance claims conditional until validated on physical hardware.
9. Keep shared types in `packages/shared` and validate external input with zod.
10. Run the relevant tests, type checks and build before considering a phase complete. Do not push unless explicitly requested.

## Commands

- `pnpm install` — install workspace dependencies
- `pnpm dev` — web, API, analysis service and bridge
- `pnpm test` / `pnpm build` / `pnpm lint` / `pnpm typecheck`
- `pnpm db:migrate` — apply database migrations
- See `docs/MKULIMA_MSMART_MVP_SETUP.md` for local setup.
