# NorthStar Ledger — Concrete Implementation Audit
**Date:** 2026-03-05  
**Auditor:** Aristotle (from codebase reading, not memory)  
**Source:** `C:\North_Star_Projects\ledger\server.js` + routes + middleware + services + signals  

---

## 1. Is Ledger the Authoritative State Machine, or Just a Journal?

**Answer: It's a journal with enforcement gates — not a state machine.**

**Implemented now:**
- Ledger is an append-only event log (SQLite `events` table). Events are immutable once written — no UPDATE on events, no state transitions within events.
- `POST /events` always INSERTs. The `logEvent()` function generates a server-authoritative `event_id` (ULID) and `created_at_utc`. Client-provided `event_id` is silently ignored.
- Authority drift detection: if a client supplies `event_id`, `created_at_utc`, `event_slug`, or `timestamp`, the request is **blocked (HTTP 423)**. This prevents clients from impersonating the authority.
- There IS a separate `resources` table (registry of databases, services, tools) that has mutable status (`active` → `deprecated` → `deleted`). This IS a state machine for resource lifecycle, with audit trail.
- There IS a `handoffs` table with a `replication_status` field (`local_only` → `staged` → `replicated`) that transitions via the reconciler. This IS a state machine for handoff replication.

**Not implemented:**
- No work-object state machine (no ChangeOrder, PunchItem, FieldIssue states, no allowed/forbidden transitions, no transition guards).
- Events don't model state transitions — they're typed journal entries with free-form `payload_json`.
- The `event_type` field is an enum validated at ingest time, but it doesn't drive state transitions. A `canonical` event with `gate_id: "gate_4"` doesn't move Gate 4 to a different state — it just records that something happened.
- System state (`systemState` object in server.js) is **in-memory only**, rebuilt from events on query. It tracks compass/drift state but isn't persisted to DB.

**Bottom line:** Ledger is an enforced, append-only journal with signal detectors and schema validation — **not** a state machine with defined states, transitions, and guards. The "state" lives in the in-memory `systemState` object and is derived, not authoritative.

---

## 2. Canonical Event Types and Which Change State

### Implemented now — all validated event types:

| Event Type | Schema Enforced | Changes State? | What It Changes |
|---|---|---|---|
| `canonical` | ✅ v1.1 (decision_rationale + context_capsule + goal_pointer required) | Yes (in-memory) | Increments `canonical_events_since_last_goal_check`. If > cadence → `drift_state = 'needs_check'` |
| `task_complete` | ✅ v1.1 | No | Just logged. No state mutation. |
| `handoff_rejected` | ✅ v1.1 | No | Just logged. Auto-emitted when validation fails. |
| `goal_declaration` | ✅ v1.1 (goal_statement + success_criteria + constraints required) | Yes (in-memory) | Sets `current_goal_pointer`, resets `drift_state` to `'ok'`, resets `canonical_events_since_last_goal_check` to 0 |
| `goal_check` | ✅ v1.1 (goal_pointer + alignment + why required) | Yes (in-memory) | Sets `last_goal_check_at`, `last_goal_check_alignment`, resets counter to 0, updates `drift_state` |
| `handoff_finalized` | No v1.1 enforcement (pass-through) | Yes (DB) | INSERTs into `handoffs` table with `replication_status: 'local_only'` |
| `handoff_reconciled` | No v1.1 enforcement | Yes (DB) | Sets `handoffs.replication_status = 'replicated'` |
| `handoff_metadata_updated` | No | Yes (DB) | Updates handoff replication fields |
| `status_update` | No | No | Journal only |
| `enforcement_test` | No | No | Journal only |
| `signal.*` | No (prefix pass-through) | No | Journal only (dedupe via `recovery_id`) |
| `spool_ttl_exceeded` | No | No | Journal only (metric) |
| `spool_drained` | No | No | Journal only (metric) |
| `reconciler_degraded` | No | No | Journal only (alert) |
| Various legacy types | No | No | Journal only |

### Not implemented:
- No domain work-object event types (e.g., `change_order.submitted`, `punch_item.assigned`, `procurement.approved`)
- No transition guards that prevent invalid sequences (e.g., you can't submit two consecutive `goal_declarations` with different goals without an intervening `goal_check` — or rather, you CAN, and nothing stops you)

---

## 3. Work Object Deep Dive: None Exist

**Not implemented.** There are zero domain work objects in the Ledger.

The Ledger currently models:
- **Resources** (registry of infrastructure: databases, services, files, APIs, tools)
- **Events** (append-only journal of system activity)
- **Handoffs** (agent context handoff artifacts with replication lifecycle)
- **Leases** (distributed locking for the reconciler)
- **Embeddings** (Gate D semantic search vectors)

There is no ChangeOrder, PunchItem, FieldIssue, or ProcurementItem schema. No allowed/forbidden transitions. No required evidence per transition. No idempotency keys per work object (only `recovery_id` on events, used for signal dedup). No work-object invariants.

**What would need to be built:**
- A `work_objects` table with `object_type`, `object_id`, `current_state`, `created_by`, `owned_by`
- A `state_transitions` table defining allowed/forbidden transitions per object type
- Transition validation middleware (like `schemaV1_1.js` but for state machines)
- Evidence requirements per transition (e.g., `punch_item.resolved` requires `photo_evidence_pointer`)
- Idempotency keys per object mutation (not just per event)

---

## 4. Artifact Pointer Contract

### Implemented now:

**"No pointer, no done"** — enforced at two levels:

**Level 1: POST /events returns `event_id` as the pointer.**
```json
{
  "status": "logged",
  "event_id": "01KJY2V5GKEZNZ84E27YNPKAY0",
  "pointer": "01KJY2V5GKEZNZ84E27YNPKAY0",  // explicit alias
  "event_slug": "aristotle.canonical.20260305T040710099Z",
  "event_type": "canonical",
  "recovery_id": null,
  "created_at_utc": "2026-03-05T04:07:10.099Z",
  "compliance": { "signals_emitted": [] }
}
```
- `event_id` is always a server-generated ULID. Client cannot set it.
- `pointer` is an explicit alias of `event_id` in the response.
- If DB write fails → degraded: returns `local_pointer` (format: `local_<timestamp_ms>_<hash_first_12>`), HTTP 202.
- If both DB and spool fail → HTTP 503, no pointer issued, task explicitly NOT complete.

**Level 2: POST /task-complete enforces schema then returns pointer.**
- Requires `event_type` (explicit, no defaults), `decision_rationale`, `context_capsule`
- Returns `pointer` on success (201), `local_pointer` on degraded (202), hard reject on total failure (503)

**Level 3: Signal detectors block invalid pointer references.**
- `invalid_pointer_reference` signal: if event body references an `event_id` or `handoff_id` that doesn't exist in the DB → blocked (HTTP 423)
- `contract_claim_without_proof` signal: if event body text contains contract tokens ("P1", "gate", "handoff", "commit") + completion verbs ("complete", "shipped", "delivered") but has no valid pointer → blocked
- Both use `normalizeForInspection()` to check nested `payload.*` fields too (payload-nesting bypass was fixed)

**Level 4: Handoff pointer validation (SP-GATE2-001).**
- Handoff events with `pointer_path` must reference a valid `event_id`
- If not → auto-emits `handoff_rejected` event and returns 400

### Not implemented:
- No artifact hash validation at the pointer level (the reconciler validates artifact directory SHA-256 hashes, but the event pointer itself is just a ULID — no content-addressable linking)
- No "artifact pointer" as a first-class type — the pointer IS the event_id, not a separate reference to an external artifact with hash verification

---

## 5. Recovery Step-by-Step

### Implemented now: `GET /recovery/bootstrap?agent=<name>`

**Completely read-only.** No mutations. Here's what it does:

1. **Query latest handoff per agent** — most recent `handoffs` row by `finalized_at_utc`, plus the most recent `events` row that references that `handoff_id`
2. **Query last N events per agent** — configurable `depth` (default 5, max 50)
3. **Query active leases** — checks `expires_at_utc > now` for each lease
4. **Project summary** — total resources, events, handoffs, local-only vs replicated counts
5. **Pointer validation** — for every handoff-event pointer found:
   - Does the `event_id` exist in the `events` table? → `resolves: true/false`
   - Does the handoff have ANY referencing event? → if not, `orphaned_handoff` violation
   - Does an active lease reference an agent with zero events? → `lease_unknown_agent` violation
6. **Integrity determination** — if `invariant_violations.length === 0` → `integrity: "OK"`, else `"FAILED"`
7. **Recovery hash** — SHA-256 of the entire payload (stable JSON serialization, sorted keys). Changes if any data changes.
8. **Return everything** — the caller (agent or `recovery.js` script) decides what to do with `integrity: FAILED`

**Safe retry vs unsafe retry:**
- `GET /recovery/bootstrap` is **always safe to retry** — it's read-only, idempotent, no side effects
- The `recovery.js` script (`C:\North_Star_Projects\recovery\recovery.js`) calls this endpoint and interprets exit codes: 0 = clean recovery, 1 = degraded, 2 = failed
- **There is no "unsafe retry" concept implemented.** Recovery doesn't mutate anything. It reads and validates.

### Not implemented:
- No automatic context injection after recovery (agent must manually read the bootstrap payload and decide what to do)
- No "bootcapsule" endpoint (was planned as sub-task 3 of Gate 4 pilot)
- No distinction between safe/unsafe operations to retry after recovery — because recovery itself never writes

---

## 6. Degraded Mode, Spool, Replay, Dedupe, and Reconciliation

### Degraded Mode — Implemented:
- **Trigger:** `POST /events` DB write throws an error (SQLite lock, corruption, etc.)
- **Behavior:** Event is written to `spool/degraded-events.jsonl` (append-only JSONL file)
- **Response:** HTTP 202 with `status: 'complete-degraded'`, `local_pointer`, `payload_hash`, `expires_at_utc`
- **TTL:** Default 4 hours (`SPOOL_TTL_HOURS` env var). After TTL, a `spool_ttl_exceeded` event is logged (if Ledger is reachable) but the spool entry is NOT deleted.
- **In-memory `systemState`:** tracks `mode: 'normal'` but there's no code that flips it to `'degraded'` based on spool activity — it's always `'normal'` in the current implementation.

### Spool — Implemented:
- **File:** `C:\North_Star_Projects\ledger\spool\degraded-events.jsonl`
- **Format per line:** `{ local_pointer, payload_hash, payload, reason, spooled_at_utc, expires_at_utc, status: 'pending'|'drained', ledger_pointer }`
- **Pointer map:** `spool/pointer-map.jsonl` tracks `local_pointer → ledger_pointer` mappings after reconciliation

### Reconciliation — Implemented (two systems):

**Spool reconciler (events):**
- Triggered via `POST /spool/reconcile` endpoint
- Reads all pending spool entries
- For each: attempts `logEvent()` to write to DB
- Dedupe guard: checks both `local_pointer` and `payload_hash` against pointer-map
- On success: marks entry as `drained`, appends mapping to pointer-map
- Emits `spool_drained` event per entry, `spool_reconciled` summary event
- TTL checker runs on interval (`checkSpoolTTL`), logs warnings for expired entries

**Handoff reconciler (artifacts):**
- Runs automatically on a timer (default 60s, jitter ±15%, exponential backoff on failure, max 10min)
- Uses lease-based distributed locking (`leases` table, agent=`reconciler`)
- For each `local_only` handoff:
  1. Validates source artifact directory (pointer.json, manifest.json, SHA-256 hash checks)
  2. Copies to shared root (`C:\Users\aaron\clawd-shared\<agent>\<handoff_id>\`)
  3. Validates destination copy
  4. Updates `replication_status` to `'replicated'`
  5. Emits `handoff_reconciled` event
- If shared root is unreachable → enters degraded mode (logged), retries with backoff

### Replay — Not implemented:
- There is a `decision-replay` service (`services/decision-replay.js`) that runs on an interval, but I didn't read its implementation in detail. The name suggests it replays decisions, but it's unclear if it actually re-executes anything or just builds replay payloads.

### Dedupe — Implemented:
- **Event level:** `recovery_id` field on events has a UNIQUE constraint. If you POST an event with the same `recovery_id`, you get HTTP 200 with `status: 'deduped'` and the original `event_id`.
- **Signal level:** Each signal gets a `dedupe_key` (SHA-256 of conversation_id + message_id + signal_type + subject_scope) and a `recovery_id` of `signal:<type>:<dedupe_key>`. Duplicate signals are caught by the UNIQUE constraint.
- **Spool level:** Reconciler checks both `local_pointer` and `payload_hash` against the pointer-map before draining. Prevents double-ingest.

---

## 7. Drift Flags — Structured Criteria

### Implemented now (compass system, in-memory):

```
drift_state: 'ok' | 'aligned' | 'misaligned' | 'uncertain' | 'needs_check'
```

**Transitions:**
1. `goal_declaration` posted → `drift_state = 'ok'`, counter reset to 0
2. `canonical` event posted → counter increments by 1
3. If counter > `goal_check_cadence` (default 20, env `GOAL_CHECK_CADENCE`) → `drift_state = 'needs_check'`, `goal_check_overdue = true`
4. `goal_check` posted with `alignment: 'aligned'` → `drift_state = 'aligned'`, counter reset to 0
5. `goal_check` posted with `alignment: 'misaligned'` → `drift_state = 'misaligned'`, counter reset to 0
6. `goal_check` posted with `alignment: 'uncertain'` → `drift_state = 'uncertain'`, counter reset to 0

**Exposed via:** `GET /api/system-status` returns all compass fields including `drift_state`, `goal_check_overdue`, `canonical_events_since_last_goal_check`, `current_goal_pointer`.

### Not implemented:
- Drift flags are **in-memory only** — they reset to defaults on process restart (though `current_goal_pointer` is re-read from DB on the system-status endpoint)
- No automated response to drift detection (no auto-notification, no blocking, no escalation)
- No persisted drift history (you'd have to scan `goal_check` events to reconstruct)
- Hub dashboard shows a drift banner (comms-hub code), but it's informational only

---

## 8. End-to-End Workflow: Failure → Reboot → Resume → Verified Done

### Actual evidence from 2026-03-05:

**Step 1: Pre-reboot state captured**
- Aristotle POSTs `canonical` event with all commit hashes, gate anchors, goal pointer
- Ledger returns: `event_id: 01KJZ6PMXQT4734XHTSPX3JPSD` (pre-reboot snapshot)
- All 6 service endpoints verified responsive

**Step 2: Reboot**
- `shutdown /r /t 30` executed
- All services go down (Ollama, PM2, comms-hub, ledger, ledger-staging, Aristotle gateway)

**Step 3: Resume (automatic)**
- Windows starts → OllamaWatchdog scheduled tasks start Ollama from `C:\Ollama\bin\ollama.exe`
- PM2-Resurrect-OnBoot scheduled task runs `cmd /c pm2 resurrect` → restores comms-hub (3001) + ledger (3002)
- **Gap found:** ledger-staging (3003) was NOT in PM2 — manual fix required (ecosystem config created, PM2 save)
- Aristotle gateway starts via Clawdbot

**Step 4: Verification**
- `reboot_verify.ps1` run → initially 2/7 PASS (Ollama + PM2 working, Ledger-staging missing)
- After fix: 7/7 PASS (later upgraded to 8/8 with pm2_startup_configured check)
- Evidence written to `C:\North_Star_Contracts\reboot_verify_result.json`

**Step 5: Post-reboot evidence anchored**
- Aristotle POSTs `canonical` event with all 7 check results
- `event_id: 01KJZA798S9YV5XA77AZACZBT8` (post-reboot evidence)
- `referenced_event_id: 01KJZ6PMXQT4734XHTSPX3JPSD` (links to pre-reboot snapshot)
- Both reference pilot: `01KJY2V5GKEZNZ84E27YNPKAY0`

**Step 6: Script hash anchored**
- Updated script (v2, 8 checks) hash: `7a586ba4533492206f9d7511d26f27f4fa62d49d92e4b1002d6c80af1f25ae15`
- `event_id: 01KK0REFBDDMRR2ATSVS8BB5BY`

### What this proves:
- Ollama survives reboot (watchdog scheduled task) ✅
- PM2 resurrects services (PM2-Resurrect-OnBoot) ✅
- Recovery bootstrap returns `integrity: OK` post-reboot ✅
- Gate D embeddings resume with cosine ranking ✅
- Goal pointer unchanged, drift=aligned ✅
- Evidence chain: pre-reboot → reboot → post-reboot → all linked via `referenced_event_id`

### What it DOESN'T prove:
- No domain work was in progress during the reboot (no half-completed task to resume)
- No spool entries were created (the failure was clean — PM2 just didn't have ledger-staging)
- No actual degraded-mode-to-recovery path was exercised (all services came back healthy)
- The "resume" was manual (Aristotle noticed the gap and fixed it) — not automatic

---

## Summary Matrix

| Capability | Status | Detail |
|---|---|---|
| Append-only event journal | ✅ Implemented | SQLite, ULID event_ids, server-authoritative |
| Schema enforcement (v1.1) | ✅ Implemented | decision_rationale, context_capsule, goal_pointer |
| Authority drift detection | ✅ Implemented | Blocks client-provided event_id/timestamps (HTTP 423) |
| Contract claim detection | ✅ Implemented | Semantic parsing of completion verbs + contract tokens |
| Pointer validation | ✅ Implemented | Referenced event_ids/handoff_ids must exist |
| Degraded spool | ✅ Implemented | JSONL append-only, local_pointer, TTL 4h |
| Spool reconciliation | ✅ Implemented | Drain to Ledger with dedupe guard |
| Handoff reconciliation | ✅ Implemented | SHA-256 artifact validation, lease-based locking |
| Recovery bootstrap | ✅ Implemented | Read-only, integrity hash, pointer validation |
| Compass / drift detection | ✅ Implemented | In-memory, goal_check cadence enforcement |
| Event dedup | ✅ Implemented | recovery_id UNIQUE constraint |
| Reboot durability | ✅ Implemented | PM2 + Ollama watchdog + verification script |
| Domain work objects | ❌ Not implemented | No ChangeOrder, PunchItem, etc. |
| State machine transitions | ❌ Not implemented | Events are journal entries, not state transitions |
| Transition guards | ❌ Not implemented | No allowed/forbidden transition enforcement |
| Evidence requirements per transition | ❌ Not implemented | Only per-event schema validation, not per-transition |
| Idempotency keys per work object | ❌ Not implemented | Only recovery_id on events |
| Persisted drift state | ❌ Not implemented | In-memory only, resets on restart |
| Auto-recovery context injection | ❌ Not implemented | Bootstrap returns data, agent must act on it |
| Bootcapsule endpoint | ❌ Not implemented | Planned for Gate 4 pilot |
