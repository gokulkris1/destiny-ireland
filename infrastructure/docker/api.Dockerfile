FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies
COPY package*.json ./
COPY services/api/package*.json ./services/api/
COPY packages/shared/package*.json ./packages/shared/
RUN npm install --workspace=services/api --workspace=packages/shared

# Copy source
COPY packages/shared ./packages/shared
COPY services/api ./services/api

# Build API (this also compiles shared sources into API dist via TS path mapping)
RUN npm run build --workspace=services/api

# ─── Production stage ────────────────────────────────────────────────────────
FROM node:20-alpine AS production
WORKDIR /app

COPY package*.json ./
COPY services/api/package*.json ./services/api/
COPY packages/shared/package*.json ./packages/shared/

RUN npm install --workspace=services/api --workspace=packages/shared --omit=dev

# API emit path includes nested services/api/src files.
COPY --from=builder /app/services/api/dist ./services/api/dist
COPY database ./database

# Place compiled shared JS at the workspace package entry path expected by Node.
COPY --from=builder /app/services/api/dist/packages/shared/src ./packages/shared/src

# Ensure runtime entry points resolve JS (not TS) inside container.
RUN sed -i 's/"main": "src\/index.ts"/"main": "src\/index.js"/' /app/packages/shared/package.json \
  && sed -i 's/"types": "src\/index.ts"/"types": "src\/index.d.ts"/' /app/packages/shared/package.json

WORKDIR /app/services/api
EXPOSE 3001
CMD ["node", "dist/services/api/src/index.js"]
