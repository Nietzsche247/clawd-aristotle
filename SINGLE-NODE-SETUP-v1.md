# SINGLE-NODE-SETUP-v1

## Prerequisites

| Component | Version | Install |
|-----------|---------|---------|
| Node.js | ≥ 24.x | https://nodejs.org |
| npm | ≥ 11.x | bundled with Node |
| Git | ≥ 2.x | https://git-scm.com |
| PM2 | ≥ 6.x | `npm install -g pm2` |
| Ollama | ≥ 0.16.x | https://ollama.com |
| cloudflared | any | https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/ |
| OS | Windows 10/11 (tested on Windows 10 Home 10.0.26200) | — |

## Required Folders

```
C:\North_Star_Projects\
  ledger\              # Ledger service (port 3002 prod, 3003 staging)
    server.js
    ledger.db          # production database (auto-created)
    ledger-staging.db  # staging database (auto-created)
    domains\change_order\  # ChangeOrder v1 domain module
  comms-hub\
    ui\                # Comms Hub dashboard (port 3001)
      server.js

C:\North_Star_Contracts\   # Canonical artifacts (POINTER-CONTRACT, scenario packets)

C:\Users\<user>\.pm2\      # PM2 home for production ledger + comms-hub
C:\Users\<user>\.pm2_fresh\ # PM2 home for ledger-staging (separate PM2 daemon)
```

## Install Dependencies

```bash
cd C:\North_Star_Projects\ledger
npm install

cd C:\North_Star_Projects\comms-hub\ui
npm install
```

## PM2 Ecosystem Configs

### Production (comms-hub + ledger)

PM2 home: default (`~/.pm2`)

```bash
# Comms Hub
pm2 start C:\North_Star_Projects\comms-hub\ui\server.js --name comms-hub

# Ledger (production)
pm2 start C:\North_Star_Projects\ledger\server.js --name ledger
```

### Staging (ledger-staging)

PM2 home: `~/.pm2_fresh` (separate daemon to isolate restarts)

```bash
# Set PM2 home for staging
set PM2_HOME=C:\Users\<user>\.pm2_fresh

# Ledger staging
pm2 start C:\North_Star_Projects\ledger\server.js --name ledger-staging ^
  --env PORT=3003 ^
  --env DB_PATH=C:\North_Star_Projects\ledger\ledger-staging.db ^
  --env OLLAMA_EMBEDDINGS_ENABLED=true ^
  --env OLLAMA_HOST=0.0.0.0:11434

pm2 save
```

## Ports

| Service | Port | Protocol |
|---------|------|----------|
| comms-hub | 3001 | HTTP |
| ledger (production) | 3002 | HTTP |
| ledger-staging | 3003 | HTTP |
| Ollama | 11434 | HTTP |
| cloudflared | — | Outbound tunnel to Cloudflare |

**Firewall:** Only Ollama needs to be accessible if using embeddings. All other services are localhost-only unless cloudflared tunnels them.

## Environment Variables

### ledger-staging (required)

| Variable | Value | Purpose |
|----------|-------|---------|
| `PORT` | `3003` | HTTP listen port |
| `DB_PATH` | `C:\North_Star_Projects\ledger\ledger-staging.db` | SQLite database path |
| `OLLAMA_EMBEDDINGS_ENABLED` | `true` | Enable embedding generation via Ollama |
| `OLLAMA_HOST` | `0.0.0.0:11434` | Ollama endpoint |
| `GOAL_CHECK_CADENCE` | `20` (default) | Events between goal_check prompts. Set to `2` for testing. |
| `SHARED_ROOT` | `C:\Users\<user>\clawd-shared` (default) | Handoff replication target |

### ledger (production)

| Variable | Value | Purpose |
|----------|-------|---------|
| `PORT` | `3002` (default) | HTTP listen port |

### comms-hub

No required env vars. Reads from `C:\North_Star_Projects\comms-hub\ui\.env` if present.

## Ollama

Ollama runs as a system service on Windows (installed via official installer).

**Required model:** `nomic-embed-text` (for embeddings)

```bash
ollama pull nomic-embed-text
```

**Architecture rule:** Only Ledger calls Ollama. No other service or agent calls Ollama directly. Ledger proxies all embedding requests.

## Restart / Resurrect Behavior

### PM2 Resurrect on Boot

A Windows scheduled task `PM2-Resurrect-OnBoot` runs `pm2 resurrect` on boot and logon:

```powershell
# Verify it exists
schtasks /Query /TN "PM2-Resurrect-OnBoot" /V
```

If missing, create it:
```powershell
schtasks /Create /TN "PM2-Resurrect-OnBoot" /TR "pm2 resurrect" /SC ONSTART /RU <user> /RL HIGHEST
schtasks /Create /TN "PM2-Resurrect-OnBoot-Logon" /TR "pm2 resurrect" /SC ONLOGON /RU <user>
```

**Critical:** Run `pm2 save` after any PM2 config changes. Resurrect restores the last saved state.

### Staging PM2

Staging uses a separate PM2 daemon. To resurrect staging:
```bash
set PM2_HOME=C:\Users\<user>\.pm2_fresh
pm2 resurrect
```

## cloudflared

Running as a persistent process (not PM2-managed). Provides Cloudflare tunnel for remote access.

```bash
# Verify running
tasklist /FI "IMAGENAME eq cloudflared.exe"
```

Configuration is tunnel-specific and managed via Cloudflare dashboard.

## Known-Good File Paths

| Path | Purpose |
|------|---------|
| `C:\North_Star_Projects\ledger\server.js` | Ledger main entry point |
| `C:\North_Star_Projects\ledger\ledger.db` | Production SQLite database |
| `C:\North_Star_Projects\ledger\ledger-staging.db` | Staging SQLite database |
| `C:\North_Star_Projects\ledger\domains\change_order\` | ChangeOrder v1 domain module |
| `C:\North_Star_Projects\comms-hub\ui\server.js` | Comms Hub entry point |
| `C:\North_Star_Contracts\` | Canonical contracts and scenario packets |
| `C:\Users\<user>\clawd-shared\` | Shared workspace for handoff replication |
| `C:\Users\<user>\.pm2\` | PM2 home (production) |
| `C:\Users\<user>\.pm2_fresh\` | PM2 home (staging) |

## Intentionally Deferred

- Multi-node replication (single node only)
- TLS/HTTPS on local services (cloudflared handles external TLS)
- Service discovery (ports are hardcoded)
- Automated backup to remote (Daedalus runs daily git push — manual restore)
- Docker/container packaging
- Installer or one-click setup script
- Log rotation (PM2 handles basic rotation)
- Monitoring/alerting beyond PM2 status
