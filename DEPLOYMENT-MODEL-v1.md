# DEPLOYMENT-MODEL-v1 — Core/Client Topology

## Topology

| Machine | Tailscale IP | Role | Hostname |
|---------|-------------|------|----------|
| Aristotle | 100.108.47.36 | **Core Node** | omni-alienware2025 |
| Plato | 100.73.106.82 | Client Node | nietzsche2025 |
| Empiricus | 100.65.240.87 | Client Node | nietzsche-i9 |

## Architecture Rule

**One authoritative Core. No forked truth.**

- Core runs: Ledger, Ledger-Staging, Comms Hub, Ollama
- Clients read from Core over Tailscale
- Clients write to Core over Tailscale (governed writes only)
- No client runs its own Ledger or event store
- No distributed consensus, no replication, no split-brain

## Client Node Contract

### Clients MAY READ (via HTTP to Core)

| Endpoint | Port | Purpose |
|----------|------|---------|
| `GET /api/system-status` | 3003 | System health |
| `GET /recovery/bootstrap` | 3003 | Recovery integrity check |
| `GET /api/recovery/bootcapsule` | 3003 | Full context for fresh agent |
| `GET /change-orders/:id` | 3003 | Projection view |
| `GET /change-orders/:id/events` | 3003 | Event stream view |
| `GET /query` | 3003 | Resource registry query |
| `GET /summary` | 3003 | Registry summary |
| `GET /events` | 3003 | Event log query |
| `GET /api/related-context` | 3003 | Gate D semantic search |
| Comms Hub dashboard | 3001 | Visual monitoring |

### Clients MAY WRITE (governed, via HTTP to Core)

| Endpoint | Port | Purpose | Governance |
|----------|------|---------|------------|
| `POST /change-orders` | 3003 | Create draft | Returns event_id + pointer |
| `POST /change-orders/:id/transition` | 3003 | State transition | Evidence validated by Core |
| `POST /events` | 3003 | Log canonical event | Schema v1.1 enforced by Core |

### Clients MUST NOT

- Run a local Ledger instance
- Call Ollama directly (Core proxies all embedding requests)
- Modify Core's filesystem
- Write to Core's SQLite directly
- Bypass Core's schema validation

### Observability

After any client write, the client MUST be able to:
1. Receive the `event_id` / `pointer` in the response
2. Read back the resulting state via GET endpoints
3. Verify the event appears in the event stream

## Network Requirements

- Tailscale mesh active between all machines
- Core ports 3001, 3002, 3003 reachable from Tailscale IPs
- No public internet exposure required (Tailscale handles NAT traversal)
- Windows Firewall must allow inbound on 3001-3003 from Tailscale subnet (100.x.x.x)

## Intentionally Deferred

- Client-side caching or offline mode
- Multi-core replication
- Authentication/authorization on Core endpoints
- Rate limiting
- TLS between nodes (Tailscale WireGuard provides encryption)
