FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies
COPY package*.json ./
COPY services/api/package*.json ./services/api/
COPY packages/shared/package*.json ./packages/shared/
RUN npm ci --workspace=services/api --workspace=packages/shared

# Copy source
COPY packages/shared ./packages/shared
COPY services/api ./services/api

# Build
RUN npm run build --workspace=packages/shared
RUN npm run build --workspace=services/api

# ─── Production stage ────────────────────────────────────────────────────────
FROM node:20-alpine AS production
WORKDIR /app

COPY package*.json ./
COPY services/api/package*.json ./services/api/
COPY packages/shared/package*.json ./packages/shared/

RUN npm ci --workspace=services/api --workspace=packages/shared --omit=dev

COPY --from=builder /app/services/api/dist ./services/api/dist
COPY --from=builder /app/packages/shared/dist ./packages/shared/dist

WORKDIR /app/services/api
EXPOSE 3001
CMD ["node", "dist/index.js"]
