FROM mcr.microsoft.com/playwright:v1.52.0-noble

WORKDIR /app

# Install curl for healthcheck
RUN apt-get update && apt-get install -y --no-install-recommends curl && \
    rm -rf /var/lib/apt/lists/*

# Copy package files and install deps
COPY package.json ./
RUN npm install --omit=dev

# Copy server code
COPY browser-server.js ./

# Create data directories
RUN mkdir -p /data/browser-profile /data/audit /data/downloads

# Non-root is ideal but Chromium in Docker needs careful handling
# Run as pwuser (Playwright's built-in non-root user) for security
# Actually, we need to run as root for --no-sandbox or handle user-data-dir perms
# We'll use root but launch Chromium with --no-sandbox (standard Docker pattern)

EXPOSE 3000

# Graceful shutdown
STOPSIGNAL SIGTERM

CMD ["node", "browser-server.js"]
