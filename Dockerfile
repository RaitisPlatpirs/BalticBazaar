# -----------------------------
# Production-ready Dockerfile for backend
# -----------------------------
# Stage 1: install dependencies for backend
FROM node:20-slim AS builder
WORKDIR /app

# System deps for building native modules (sqlite3)
RUN apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
        build-essential python3 pkg-config libsqlite3-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy backend package definition
COPY server/package*.json ./

# Install prod deps and rebuild native modules
RUN npm install --production --build-from-source

# Copy backend source
COPY server/. ./

# Rebuild sqlite3 native binding against final source
RUN npm rebuild sqlite3 --build-from-source

# Optional build step (e.g., TypeScript); skip if none
RUN npm run build || echo "No build script"

# -----------------------------
# Stage 2: slim runtime image
FROM node:20-slim
WORKDIR /app

# Environment vars
ENV NODE_ENV=production
ENV PORT=4001

# Copy app from builder stage (includes node_modules)
COPY --from=builder /app /app

# Expose app port
EXPOSE 4001

# Default command
CMD ["node", "index.js"]
