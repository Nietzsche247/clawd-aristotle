# Ritual C v1 — Compliance & Health

*One page. Three checks. Ships with Z:\ replication + lease lifecycle.*

---

## Prerequisites (ship together — non-negotiable)

### P1: Z:\ Replication in Ritual A (endsession.js)
```
local write → Z:\clawd\{agent}\{handoff_id}\_staging\ (copy all artifacts)
  → hash verify (recompute sha256 of staged files vs manifest)
  → ledger finalize (POST /events with event_id string, replication_status: "replicated")
  → rename Z:\_staging\ → Z:\clawd\{agent}\{handoff_id}\ (atomic promotion)
```
- If Z:\ unreachable: finalize with `replication_status: "local_only"`, log warning. Do NOT block handoff.
- Recovery preference order: Z:\ finalized → local finalized → local spool (degraded).

### P2: Lease Lifecycle (supervisor loop)
- Supervisor renews lease every `TTL / 3` (e.g., TTL=120s → renew every 40s).
- On renew failure (Ledger down, network error):
  1. Set agent status → `degraded`
  2. Force spool-complete handoff (Ritual A with `replication_status: "local_only"`)
  3. Log event: `lease_renewal_failed`
- Lease `renewal_token` required on every renewal (existing Ledger enforcement).

### P3: Event Semantics Fix
- `event_id` = caller-generated **string** (format: `{agent}-{type}-{UTC_ISO}-{4hex}`), NOT the auto-increment `id`.
- All Ledger endpoints accept and return `event_id` (string).
- `id` (integer) remains internal DB primary key — never exposed in API responses or artifacts.
- `finalize.marker` and all artifacts reference `event_id` (string), not `id`.

---

## Ritual C — Three Checks

Runs on cron (every 30 min) or on-demand via `node ritual-c.js --agent={agent}`.

All timestamps UTC. No local time anywhere.

### Check 1: Drift (BLOCKING)

**What:** Verify Obsidian state matches Ledger + Artifacts.

**Procedure:**
1. GET `/handoff_current?agent={agent}` → latest `handoff_id`, `finalized_at_utc`
2. Read local `pointer.json` from artifact path
3. Read `STATE.md` → extract `handoff_id` field
4. Compare:
   - `STATE.md.handoff_id` == Ledger `handoff_id` == `pointer.json.handoff_id`
   - `finalize.marker.manifest_hash` == recomputed sha256 of manifest.json

**Pass:** All match.  
**Fail:** Log `drift_detected` event with mismatched fields. Exit code 1. **Do not auto-fix.** Surface to operator.

**Why blocking:** Drift means someone or something mutated state outside the ritual pipeline. Auto-fixing could overwrite legitimate manual changes. Human decides.

### Check 2: Replication Debt (AUTO-FIX)

**What:** Find finalized handoffs that exist locally but not on Z:\.

**Procedure:**
1. GET `/handoff_current?agent={agent}` → get `artifact_paths`, `replication_status`
2. If `replication_status == "local_only"`:
   a. Check Z:\ reachability
   b. If reachable: copy local → Z:\_staging, hash verify, rename to final
   c. POST `/events` with `event_id: "{agent}-replication_repaid-{utc}-{hex}"`, update handoff metadata
   d. If Z:\ still unreachable: log `replication_debt_persists`, no action

**Pass:** `replication_status == "replicated"` or debt successfully repaid.  
**Warn:** Z:\ unreachable, debt persists. Log and continue.

### Check 3: Lease Debt (AUTO-FIX)

**What:** Verify active lease exists and is not expired.

**Procedure:**
1. GET `/leases?agent={agent}` → `lease_active`, `expires_at_utc`, `renewed_at_utc`
2. If `lease_active == false` or `expires_at_utc < now_utc`:
   a. Attempt lease acquisition: POST `/leases` with new `renewal_token`
   b. If acquired: log `lease_reacquired` event
   c. If failed (another holder): log `lease_conflict`, surface to operator
3. If `lease_active == true` but `renewed_at_utc` is stale (> TTL * 0.8): log `lease_renewal_overdue` warning

**Pass:** Active lease, recently renewed.  
**Auto-fix:** Reacquire expired lease.  
**Fail:** Lease conflict (another agent holds it). Surface to operator.

---

## New Ledger Endpoints

### GET /events
**Query params:** `agent` (optional), `type` (optional), `limit` (default 50), `since_utc` (optional)  
**Returns:** Array of events ordered by `created_at_utc` DESC.  
**Each event:** `{ event_id (string), agent, event_type, payload, created_at_utc }`  
**Note:** `id` (integer PK) is NOT returned.

### GET /healthfacts
**Query params:** `agent` (required)  
**Returns:**
```json
{
  "agent": "aristotle",
  "checked_at_utc": "2026-03-01T22:00:00Z",
  "drift": { "status": "clean|drift_detected", "details": {} },
  "replication": { "status": "replicated|local_only|debt_repaid|z_unreachable" },
  "lease": { "status": "active|expired|reacquired|conflict", "expires_at_utc": "...", "ttl_remaining_s": 80 },
  "last_handoff": { "handoff_id": "...", "event_id": "...", "finalized_at_utc": "..." },
  "last_ritual_c_utc": "2026-03-01T21:30:00Z"
}
```

---

## Acceptance Criteria

1. `node ritual-c.js --agent=aristotle` runs all 3 checks, outputs JSON summary, exits 0 (clean) or 1 (drift detected)
2. `GET /events?agent=aristotle&limit=5` returns recent events with string `event_id`, no integer `id`
3. `GET /healthfacts?agent=aristotle` returns live health assessment
4. Ritual A (endsession.js) writes to Z:\ when available, degrades gracefully when not
5. Lease supervisor loop runs in background, renews at TTL/3, force-spools on failure
6. All timestamps UTC. Zero local time references in any artifact, event, or API response.
