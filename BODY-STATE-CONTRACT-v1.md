# BODY-STATE-CONTRACT-v1 — Agent Environment Discovery

## Purpose
Each agent must know what it can do. Body state is the operational truth about an agent's environment — machine, network, tools, permissions, access. It is discovered, stored, and reloaded.

## Schema

```json
{
  "agent_name": "string",
  "machine_name": "string (hostname)",
  "node_role": "core | client | specialist",
  "os": "string (e.g. Windows_NT 10.0.26200)",
  "hardware_summary": "string (CPU, RAM, disk)",
  "network_identity": {
    "tailscale_ip": "string",
    "lan_ip": "string",
    "hostname": "string",
    "reachable_endpoints": [
      { "name": "string", "url": "string", "status": "reachable | unreachable" }
    ]
  },
  "installed_runtimes": {
    "node": "string | null",
    "npm": "string | null",
    "git": "string | null",
    "pm2": "string | null",
    "ollama": "string | null",
    "python": "string | null"
  },
  "service_access": [
    { "name": "string", "port": "number", "url": "string", "reachable": "boolean" }
  ],
  "filesystem_access": {
    "writable_paths": ["string"],
    "readable_paths": ["string"],
    "config_paths": ["string"]
  },
  "permissions": {
    "is_admin": "boolean",
    "can_control_services": "boolean",
    "can_write_ledger": "boolean",
    "can_create_users": "boolean",
    "notes": "string"
  },
  "available_tools": ["string"],
  "missing_dependencies": ["string"],
  "last_discovered_at": "ISO-8601",
  "discovery_method": "manual | automated | bootstrap",
  "notes": "string"
}
```

## Behavior Requirements

### 1. Discover During Install/Bootstrap
On first run or after machine migration, the agent discovers its environment and populates body state. Use runtime checks (`node -v`, endpoint pings, path tests).

### 2. Store Canonically
Body state is stored as:
- A JSON file on disk: `body-state-{agent_name}.json` in the agent's workspace or `C:\North_Star_Contracts\`
- Optionally anchored in Ledger as a `canonical` event with the body state in payload

### 3. Reload on Startup/Recovery
After restart or compaction, reload body state from disk. If stale (>24h), re-discover.

### 4. Request Missing Prerequisites
If `missing_dependencies` is non-empty, the agent should:
- Log the gaps
- Request installation from coordinator or human
- Do not silently proceed without required tools

### 5. Body State Is Operational, Not Identity
Body state says what the agent CAN DO, not who it IS. Identity lives in SOUL.md. Body state lives in the body-state artifact.

## SOUL.md Integration
SOUL.md should contain:
- Role identity (who am I, what's my job)
- Bootstrap instructions (where to start)
- Pointer to body-state artifact location

SOUL.md should NOT contain full environment details, installed runtimes, network config, etc. That belongs in body state.
