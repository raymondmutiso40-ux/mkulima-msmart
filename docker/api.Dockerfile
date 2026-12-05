# Mkulima MSmart — API image (Fastify, backend/api).
# Build from the repo root (the build context must include packages/shared):
#   docker build -f docker/api.Dockerfile -t mkulima-api .
#   docker run -p 3001:3001 --env-file .env mkulima-api
#
# Required at runtime (set in the host's settings, never in git):
#   DATABASE_URL   Supabase Session pooler connection string
#   FRONTEND_URL   Frontend origin(s), comma-separated, for CORS
#   BRIDGE_TOKEN   Shared secret the drone bridge must present
# The host's PORT is honoured; health check: GET /health

# ---- build ----
FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable
COPY . .
RUN pnpm install --frozen-lockfile \
 && pnpm build:api \
 && pnpm prune --prod

# ---- runtime ----
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    API_HOST=0.0.0.0 \
    PORT=3001

COPY --from=build /app/package.json ./package.json
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages/shared/package.json ./packages/shared/package.json
COPY --from=build /app/packages/shared/dist ./packages/shared/dist
COPY --from=build /app/packages/shared/node_modules ./packages/shared/node_modules
COPY --from=build /app/backend/api/package.json ./backend/api/package.json
COPY --from=build /app/backend/api/dist ./backend/api/dist
COPY --from=build /app/backend/api/node_modules ./backend/api/node_modules

USER node
EXPOSE 3001
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/health" >/dev/null || exit 1

CMD ["node", "backend/api/dist/server.js"]
