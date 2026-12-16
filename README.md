# Recovery Module — SP-RECOVERY-001

## Purpose

Ritual B Recovery Runner. Makes compaction a non-event by providing a deterministic,
read-only recovery path any agent can execute after waking up fresh.

The ledger at `C:\North_Star_Projects\ledger` is the **authority chain**.
This script validates against ledger pointers and hashes — never against derived data.

## Usage

```bash
# Minimal — fetch recovery context for a specific agent
node recovery.js --agent=aristotle

# With depth (last N events per agent, default 5, max 50)
node recovery.js --agent=daedalus --depth=10

# Custom ledger port (default 3003 = staging)
node recovery.js --agent=aristotle --port=3003

# Against production ledger
node recovery.js --agent=aristotle --port=3002
```

## Exit Codes

| Code | Meaning                                              |
|------|------------------------------------------------------|
| 0    | **Clean** — ledger reachable, integrity OK           |
| 1    | **Degraded** — ledger reachable, integrity FAILED (broken pointers) |
| 2    | **Failed** — ledger unreachable or response unreadable |

## Output (stdout)

JSON recovery payload. Parse with `| node -e "const d=require('fs').readFileSync('/dev/stdin','utf8'); console.log(JSON.parse(d).handoff_state)"` or equivalent.

Key fields:
- `recovery_status` — "OK" | "DEGRADED" | "FAILED"
- `integrity` — "OK" | "FAILED"
- `invariant_violations[]` — empty = clean
- `handoff_state[]` — active handoffs per agent
- `recent_events_by_agent` — last N events keyed by agent
- `active_leases[]` — leases with TTLs
- `project_summary` — counts
- `recovery_hash` — SHA-256 of payload (deterministic)
- `hash_validated` — true = local recomputation matched server hash
- `local_hash_check.match` — boolean

## Server Endpoint

```
GET http://localhost:3003/recovery/bootstrap
GET http://localhost:3003/recovery/bootstrap?agent=aristotle&depth=10
GET http://localhost:3003/recovery/metrics
```

## Stop-the-Line Contract

- Any broken pointer → `integrity: "FAILED"` — not a warning
- Orphaned handoff (no referencing event) → violation
- Active lease for unknown agent → violation
- Empty `invariant_violations[]` is the only "all clear"

## Zero Dependencies

`recovery.js` uses only Node.js built-ins: `node:http` and `node:crypto`.
No npm install required.
