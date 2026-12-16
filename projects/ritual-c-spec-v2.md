# Ritual C v2 — Compliance & Health

*One page. Three checks. Ships with Z:\ replication + lease lifecycle.*
*v2: Incorporates Steel Man review (ritual-c-v1-review.md). All 5 findings addressed.*
*v2.1: Aaron's amendments — ULID for event_id, PATCH whitelist, shared_root over drive letters.*

---

## Shared Root Configuration

All references to "Z:\" in code use a config variable `shared_root`.
- Default: UNC path `\\nietzsche-i9\clawd` (network share on nietzsche-i9)
- Optionally mapped to Z:\ for convenience — code never references drive letters directly.
- Config location: `C:\clawd\config.json` → `{ "shared_root": "\\\\nietzsche-i9\\clawd" }`
- All artifact paths on shared: `{shared_root}\{agent}\{handoff_id}\`

---

## Prerequisites (ship together)

### P1: Z:\ Replication in Ritual A (endsession.js)

**Corrected ordering (v2):** Promote BEFORE marking replicated.

```
1. Write all artifacts locally → C:\clawd\{agent}\{handoff_id}\
2. Write spool.marker locally
3. If {shared_root} reachable:
   a. Copy artifacts → {shared_root}\{agent}\{handoff_id}\_staging_{event_id}\
   b. Recompute sha256 of all staged files vs manifest
   c. If match: write PROMOTE_READY.marker inside _staging dir
   d. Rename _staging_{event_id}\ → {shared_root}\{agent}\{handoff_id}\ (atomic promotion)
   e. Write REPLICATED.marker inside promoted dir
   f. POST /events: replication_status = "replicated"
   g. Write finalize.marker locally (contains event_id, manifest_hash, pointer_hash)
4. If {shared_root} unreachable:
   a. POST /events: replication_status = "local_only"
   b. Write finalize.marker locally
```

**Crash recovery:** On startup, scan for `_staging_*` dirs on `{shared_root}`. If `PROMOTE_READY.marker` exists, verify hashes and complete promotion. If no marker, delete stale staging dir.

**Single-writer lock:** Ritual A acquires lease before writing. Lease = write lock. No concurrent endsession for the same agent.

**Manifest immutability:** `manifest.json` is generated first and frozen. All copies hash against the frozen manifest. No writes to artifact dir after manifest creation.

### P2: Lease Lifecycle

- Supervisor renews every `TTL/3 ± 10% jitter` (TTL from config, default 120s → renew ~37-43s).
- Every renewal response includes: `holder_instance_id`, `expires_at_utc`, `lease_version` (monotonic).
- On supervisor startup/resume:
  1. `GET /leases?agent={agent}` — verify holder matches this instance
  2. If mismatch → set degraded, emit `lease_conflict`, do NOT proceed as leader
  3. If match or no holder → acquire/renew normally
- On renew failure (Ledger down):
  1. Write `lease_renewal_failed.json` to local spool (replay later)
  2. Force spool-complete handoff (Ritual A, local-only mode)
  3. Set agent status → degraded
- `/leases` response includes `ttl_s` field.

### P3: Event Semantics

- `event_id`: **ULID** (Universally Unique Lexicographically Sortable Identifier)
  - 26-char Crockford base32, e.g. `01HXYZ1234ABCDEF5678GHIJ90`
  - Encodes millisecond timestamp + 80 bits of randomness
  - Lexicographically sortable (natural time ordering in indexes/queries)
  - Use `ulid` npm package (or equivalent)
- `event_slug`: dot-delimited human-readable label for log readability
  - Format: `{agent}.{event_type}.{YYYYMMDD}T{HHMMSSmmm}Z`
  - Example: `aristotle.handoff_finalized.20260301T031151000Z`
  - Segments: agent and event_type must match `[a-z0-9_]+`
  - **Not used as identifier.** For logging/debugging only.
- `event_type`: the canonical type field everywhere (not `type`)
- `id` (integer PK) never exposed in API responses.

---

## Ritual C — Three Checks

Runs on cron (every 30 min) or `node ritual-c.js --agent={agent}`.
All timestamps UTC. No local time in any artifact, event, or API response.

**Handoff-in-progress guard:** If `handoff_in_progress.marker` exists locally (written by Ritual A at start, deleted at end), Ritual C skips all checks and exits with code 2 (skipped). Prevents false drift during active handoff.

### Check 1: Drift (BLOCKING for hard drift, AUTO-FIX for soft drift)

**Hard drift (exit code 1, surface to operator):**
- `STATE.md.handoff_id` ≠ Ledger `handoff_id`
- Manifest hash recomputed from files ≠ `manifest.json` recorded hashes
- Evidence of divergent histories (pointer.prev_handoff_id doesn't chain)

**Soft drift (auto-repair, log event):**
- Missing `pointer.json` → regenerate from Ledger + manifest
- Missing `finalize.marker` but manifest hashes match → regenerate from Ledger
- Pointer references older handoff but Ledger + STATE.md agree on current → rewrite pointer
- **Never auto-edit STATE.md, MEMORY.md, or DIARY.md**

**Procedure:**
1. `GET /handoff_current?agent={agent}` → latest `handoff_id`, `finalized_at_utc`
2. Read local `pointer.json`, `manifest.json`, `finalize.marker` from artifact path
3. Read `STATE.md` → extract `handoff_id`
4. If Ledger says `replicated`: confirm `{shared_root}` final dir exists with matching manifest (non-blocking if `{shared_root}` down)
5. Classify mismatches as hard or soft per above
6. Auto-fix soft drift, block on hard drift

### Check 2: Replication Debt (AUTO-FIX)

**Scope:** Scan ALL recent `local_only` handoffs, not just current.

**Procedure:**
1. `GET /handoffs?agent={agent}&replication_status=local_only&limit=50`
2. For each outstanding handoff:
   a. Check `{shared_root}` reachability
   b. If reachable: copy local → `{shared_root}\_staging_{event_id}`, hash verify, promote, write REPLICATED.marker
   c. `POST /events` with `event_type: "replication_repaid"`
   d. `PATCH /handoffs/{handoff_id}` → `replication_status: "replicated"`
3. If `{shared_root}` unreachable: log `replication_debt_persists` for each, continue
4. Also scan `{shared_root}` for stale `_staging_*` dirs (no PROMOTE_READY.marker + age > 1h) → delete

**Pass:** Zero `local_only` handoffs remaining (or `{shared_root}` unreachable, logged).

### Check 3: Lease Debt (AUTO-FIX)

**Procedure:**
1. `GET /leases?agent={agent}` → `lease_active`, `expires_at_utc`, `renewed_at_utc`, `ttl_s`, `holder_instance_id`
2. If `lease_active == false` or expired:
   a. Attempt acquisition: `POST /leases`
   b. Success → log `lease_reacquired`
   c. Fail (holder conflict) → log `lease_conflict`, surface to operator
3. If active but `renewed_at_utc` stale (> `ttl_s * 0.8`): log `lease_renewal_overdue` warning
4. If supervisor loop appears dead (lease overdue + no recent renewal events): flag `supervisor_stalled`

---

## New/Modified Ledger Endpoints

### GET /events
- Params: `agent` (opt), `event_type` (opt), `limit` (default 50), `since_utc` (opt)
- Returns: `[{ event_id, agent, event_type, payload, created_at_utc }]` ordered DESC
- `id` (int PK) never returned

### GET /healthfacts?agent={agent}
```json
{
  "agent": "aristotle",
  "checked_at_utc": "2026-03-01T22:00:00.000Z",
  "drift": { "status": "clean|hard_drift|soft_drift_repaired", "details": {} },
  "replication": { "status": "replicated|local_only|debt_repaid|z_unreachable", "outstanding_count": 0 },
  "lease": { "status": "active|expired|reacquired|conflict|supervisor_stalled", "expires_at_utc": "...", "ttl_s": 120, "ttl_remaining_s": 80 },
  "last_handoff": { "handoff_id": "...", "event_id": "...", "finalized_at_utc": "..." },
  "last_ritual_c_utc": "2026-03-01T21:30:00.000Z"
}
```

### GET /handoffs?agent={agent}&replication_status={status}&limit={n}
- Returns recent handoffs filtered by replication status
- Used by Check 2 to scan all outstanding debt

### PATCH /handoffs/{handoff_id}
- **Caller restriction:** Only callable by Ritual C reconciler or lease supervisor. Enforced via `X-Caller-Role` header — must be `reconciler` or `supervisor`. All other callers receive 403.
- **Whitelist of mutable fields (exhaustive — no others accepted):**
  - `replication_status`: enum `"local_only" | "staged" | "replicated"`
  - `replication_verified_at_utc`: ISO 8601 timestamp of last Z:\ verification
- Any field not in the whitelist → 400 Bad Request, field name in error message.
- Every mutation logs an audit event with: `event_id` (ULID), `event_type: "handoff_metadata_updated"`, `event_slug`, `patch_applied` (the exact fields changed), `caller_role`.
- **Handoff truth (handoff_id, agent, finalized_at_utc, manifest_hash, pointer_hash) is IMMUTABLE.** No endpoint can modify these after finalization.

### Modified: GET /leases response
- Now includes: `ttl_s`, `holder_instance_id`, `lease_version`

---

## Source-of-Truth Hierarchy (explicit)

| Question | Authority |
|----------|-----------|
| Current handoff_id + finalized_at | **Ledger** |
| Artifact integrity (hash correctness) | **Manifest + local files** |
| Shared availability | **{shared_root} final dir + REPLICATED.marker** |
| Semantic state (meaning, context) | **Obsidian .md files** |
| Replication claim | **{shared_root} marker > Ledger claim** (Ritual C trusts markers over metadata) |

---

## Acceptance Criteria

1. `node ritual-c.js --agent=aristotle` → exits 0 (clean), 1 (hard drift), 2 (skipped/in-progress)
2. `GET /events?agent=aristotle&limit=5` → string `event_id`, no integer `id`
3. `GET /healthfacts?agent=aristotle` → live health with all 3 check statuses
4. `GET /handoffs?agent=aristotle&replication_status=local_only` → lists debt
5. Ritual A writes `handoff_in_progress.marker` at start, deletes at end
6. Ritual A: Z:\ promote happens BEFORE Ledger claims `replicated`
7. Lease supervisor: renews at TTL/3 ± jitter, validates holder on startup, spools on failure
8. event_id: 12 hex entropy, dot-delimited, `event_type` consistent everywhere
9. All timestamps UTC. Zero local time anywhere.
