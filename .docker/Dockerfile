# Node version, can be overridden with --build-arg
ARG NODE_VERSION=24.16.0-alpine

# =========================================
# Stage 1: build the app with webpack
# =========================================
FROM node:${NODE_VERSION} AS builder

# Set working directory inside the container
WORKDIR /app

# Let the built-in "node" user write to the app folder
RUN chown node:node /app

# Run as non-root for security
USER node

# Copy dependency files first, to reuse the cached install layer
COPY --chown=node:node package.json package-lock.json ./

# Script needed by postinstall
COPY --chown=node:node scripts/clear-cache.ts ./scripts/

# Install exact versions from the lock file, with a cached npm folder
RUN --mount=type=cache,target=/home/node/.npm,uid=1000,gid=1000 \
  npm ci

# Copy the rest of the source code
COPY --chown=node:node . .

# Create the production build in /app/build
RUN npm run build:prod

# =========================================
# Stage 2: serve static files with Nginx
# =========================================
FROM nginx/nginx-unprivileged:stable-alpine-slim AS runner

# Custom config: SPA fallback, gzip and cache headers
COPY ./config/nginx/nginx.conf /etc/nginx/conf.d/default.conf

# Only the build output goes into the final image
COPY --from=builder /app/build /usr/share/nginx/html

# Nginx port (the image already has a CMD that starts it)
EXPOSE 80
