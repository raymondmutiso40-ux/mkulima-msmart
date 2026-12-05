# Mkulima MSmart — web frontend image.
# Builds packages/shared + frontend (Vite) and serves frontend/dist with
# frontend/serve.mjs (SPA fallback + GET /health) on $PORT (default 3000).
#
# Build from the repo root (the build context must include packages/shared):
#   docker build -f docker/frontend.Dockerfile -t mkulima-web --build-arg VITE_API_URL=https://api.example.com .
#   docker run -p 3000:3000 mkulima-web

# ---- build ----
FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable

# Vite inlines VITE_* vars at build time, so the API URL must be a build arg.
ARG VITE_API_URL=""
ENV VITE_API_URL=${VITE_API_URL}

COPY . .
RUN pnpm install --frozen-lockfile && pnpm build

# ---- runtime (no node_modules needed: the server has zero dependencies) ----
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    HOST=0.0.0.0

COPY --from=build /app/frontend/serve.mjs ./frontend/serve.mjs
COPY --from=build /app/frontend/dist ./frontend/dist

USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/health" >/dev/null || exit 1

CMD ["node", "frontend/serve.mjs"]
