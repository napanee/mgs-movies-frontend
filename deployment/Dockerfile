# ── Stage 1: Build ────────────────────────────────────────────────────────────
FROM node:26-alpine AS builder

RUN npm install -g pnpm@12.29.0

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm run generate:graphql
RUN pnpm run build

# ── Stage 2: Production Runtime ───────────────────────────────────────────────
# Nitro bundles the server and its dependencies into .output.
FROM node:26-alpine AS runtime

ENV NODE_ENV=production \
	PORT=3000

WORKDIR /app

COPY --from=builder /app/.output ./.output

ARG BUILD
ENV BUILD=$BUILD

USER node
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
