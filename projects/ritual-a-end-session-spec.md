# Ritual A — End Session Protocol Spec

*Author: Aristotle | Date: 2026-02-28 | Status: DRAFT v2 — revised per Steel Man review*

---

## Purpose

Capture an agent's operational state into durable, hash-verified artifacts before session end, compaction, or graceful shutdown. This is the WRITE side of the recovery loop — Ritual B is the READ side.

Without Ritual A artifacts, Ritual B has nothing to recover from.

---

## Trigger

Any of:
- Graceful session end (agent finishing work)
- Pre-compaction flush (context window approaching limit)
- Explicit handoff request (`--handoff` flag)
- Heartbeat detecting context pressure (>80% window utilization)
- Cron-scheduled periodic snapshots

---

## The End Session Sequence

```
STEP 1: GATHER STATE
  Collect current operational context:
    - current_task: what the agent is actively working on
    - next_actions[]: ordered list of what to do next
    - blockers[]: anything preventing progress
    - team_status{}: known state of other agents
    - active_project: which project context is loaded
    - key_decisions[]: significant decisions made this session
    - open_threads[]: conversations/tasks awaiting response
  
  Package into state.json with schema version

STEP 2: STAGE HANDOFF
  POST http://localhost:3002/events
  {
    event_type: "handoff_staged",
    agent: "{agent_id}",
    handoff_id: "{agent}-{timestamp_utc}",
    metadata: { trigger, session_id, context_tokens_used }
  }
  → Ledger records staging event, returns event_id
  → If Ledger unreachable: continue locally with spool.marker (degraded)

STEP 3: WRITE ARTIFACTS (to temp dir, atomic move later)
  Temp dir: {artifact_root}/{agent}/.tmp-{handoff_id}/
  Final dir: {artifact_root}/{agent}/{handoff_id}/
  
  HASHING RULES (resolves circular dependency):
  - Manifest does NOT hash itself or pointer.json
  - Manifest hashes: state.json + all ancillary files
  - Pointer.json contains manifest_hash (sha256 of manifest.json bytes)
  - Pointer.json does NOT contain a self-hash
  - Ledger stores both manifest_hash and pointer_hash on finalize
  - Ritual B validates: manifest hashes → then manifest_hash in pointer → then pointer_hash from Ledger/marker

  Write order:
    a) state.json         — operational state from Step 1
    b) ancillary files    — diary_excerpt.md, context_bundle.json (optional)
    c) manifest.json      — sha256 hashes of state.json + ancillary files ONLY
    d) pointer.json       — { handoff_id, agent, artifact_path,
                              finalized_at_utc: null,
                              prev_handoff_id, manifest_hash }
       (pointer.json is IMMUTABLE after write — Step 7 does NOT mutate it.
        Finalization metadata goes into finalize.marker instead.)
  
  Manifest structure:
  {
    "schema_version": "1.0",
    "handoff_id": "...",
    "agent": "...",
    "created_at_utc": "...",
    "files": {
      "state.json": { "sha256": "...", "bytes": N, "critical": true },
      "diary_excerpt.md": { "sha256": "...", "bytes": N, "critical": false },
      "context_bundle.json": { "sha256": "...", "bytes": N, "critical": false }
    }
  }

  NOTE: manifest.json and pointer.json are NOT listed in manifest.files.
  They are validated via pointer.manifest_hash and Ledger's pointer_hash respectively.

  Optional ancillary files:
    - diary_excerpt.md  — last few diary entries for identity recovery
    - context_bundle.json — additional context (recent conversations, etc.)
  
  CONCURRENCY: Acquire per-agent filesystem lock before writing.
  Release lock only after atomic move to final dir completes (or on failure).

STEP 4: VALIDATE HASHES
  Recompute sha256 for every file listed in manifest.json.files
  Verify all match
  Compute sha256 of manifest.json → verify matches pointer.manifest_hash
  If any critical file mismatch: ABORT and retry once
  If retry fails: log error, proceed to local spool only (do NOT finalize)
  
  Atomic move: rename temp dir → final dir
  (On Windows: Move-Item; ensures no partial reads by recovery)

STEP 5: WRITE MARKERS
  If Ledger was reachable in Step 2:
    Write spool.marker (local success indicator):
    {
      "handoff_id": "...",
      "spooled_at_utc": "...",
      "hash_verified": true/false,
      "ledger_staged": true
    }
  
  If Ledger was NOT reachable:
    Write spool.marker with ledger_staged: false
    → Ritual B will detect this as an unfinalized local spool

STEP 6: REPLICATE (if shared storage available)
  Copy artifact directory to shared artifact root (if configured)
  Re-validate hashes at destination
  If replication fails: log warning, continue (local copy is sufficient)

STEP 7: FINALIZE
  Compute pointer_hash = sha256 of pointer.json (immutable since Step 3d)
  
  POST http://localhost:3002/events
  {
    event_type: "handoff_finalized",
    agent: "{agent_id}",
    handoff_id: "{handoff_id}",
    recovery_id: "{agent}:{handoff_id}:{session_uuid}",
    metadata: {
      artifact_paths: [
        "{local_artifact_root}/{agent}/{handoff_id}",
        "{shared_artifact_root}/{agent}/{handoff_id}"  // if replicated
      ],
      manifest_hash: "{sha256 of manifest.json}",
      pointer_hash: "{pointer_hash}",
      hash_status: "clean" | "noncritical_mismatch",
      files_count: N,
      total_bytes: N,
      host: "{hostname}"
    }
  }
  → Ledger upserts handoff record, marks as finalized
  → Ledger stores artifact_paths array (Ritual B probes in order for reachable path)
  → This is what GET /handoff_current will return

  pointer.json is NOT mutated. Finalization metadata goes into finalize.marker.
  
  Write finalize.marker LAST (this is what Ritual B looks for):
  {
    "handoff_id": "...",
    "finalized_at_utc": "...",
    "ledger_event_id": N,
    "manifest_hash": "...",
    "pointer_hash": "..."
  }

  If Ledger unreachable: skip finalize, leave as spooled-only
  → Ritual B degraded mode will find this via spool.marker

STEP 8: RELEASE LEASE
  If agent holds an active lease:
    POST http://localhost:3002/leases
    { agent: "{agent_id}", action: "release" }
  Log lease release event

STEP 9: UPDATE DIARY
  Append to DIARY.md:
    - Session summary (what was accomplished)
    - Handoff ID for traceability
    - Any unfinished work or open threads
  This is the human-readable complement to state.json
```

---

## State Schema (state.json)

```json
{
  "schema_version": "1.0",
  "handoff_id": "aristotle-2026-02-28T20:00:00Z-a7b3",  // UUID suffix prevents same-second collisions
  "agent": "aristotle",
  "session_id": "uuid",
  "created_at_utc": "2026-02-28T20:00:00Z",
  "prev_handoff_id": "aristotle-2026-02-27T23:00:00Z",
  "trigger": "pre_compaction",
  "context_pressure": 0.82,
  
  "current_task": "Building Ritual A end-session protocol",
  "active_project": "v3-system-architecture",
  
  "next_actions": [
    { "priority": 1, "action": "Integrate recovery.js into all agent BOOTSTRAP.md", "assignee": "daedalus" },
    { "priority": 2, "action": "Wire /healthfacts endpoint to dashboard", "assignee": "thales" }
  ],
  
  "blockers": [],
  
  "team_status": {
    "daedalus": { "status": "available", "last_task": "Built recovery.js" },
    "thales": { "status": "available", "last_task": "Verified Ritual B prereqs" },
    "steelman": { "status": "available", "last_task": "Reviewed Ritual B spec" },
    "researcher": { "status": "idle", "last_task": "Maven signal monitoring" }
  },
  
  "key_decisions": [
    "Ritual B approved with Steel Man's 5 must-haves",
    "Configurable artifact roots instead of hardcoded Z:\\"
  ],
  
  "open_threads": [
    { "thread": "Dashboard /healthfacts endpoint", "status": "planned" }
  ]
}
```

---

## Implementation Plan

### Phase 1: Core Script (Daedalus)
- [ ] Write `endsession.js` at `C:\North_Star_Projects\recovery\endsession.js`
- [ ] Accept `--agent` parameter (default: detect from workspace)
- [ ] Accept `--trigger` parameter (manual | pre_compaction | scheduled | heartbeat)
- [ ] Accept `--dry-run` flag (gather + validate but don't write)
- [ ] State gathering via agent workspace inspection (read STATE.md, parse current context)
- [ ] Full artifact write sequence with hash validation
- [ ] Finalize with Ledger or degrade gracefully
- [ ] Exit codes: 0=finalized, 1=spooled-only (degraded), 2=failed
- [ ] Structured JSON output summary

### Phase 2: Lease Release Extension (Daedalus)
- [ ] Add `action: "release"` support to POST /leases in Ledger
- [ ] Verify lease ownership before release (must hold valid token)

### Phase 3: Automation Hooks
- [ ] Pre-compaction trigger: detect context pressure, auto-run
- [ ] Heartbeat integration: periodic state snapshots
- [ ] Cron option: scheduled snapshots (e.g., every 2 hours during active work)

### Phase 4: Testing (Steel Man reviews, Thales executes)
- [ ] Test: full finalize flow with Ledger up
- [ ] Test: degraded flow with Ledger down (spool-only)
- [ ] Test: hash validation catches corruption, aborts + retries
- [ ] Test: Ritual A artifact → Ritual B recovery round-trip
- [ ] Test: concurrent handoff attempts by same agent
- [ ] Test: lease release after successful handoff

---

## Acceptance Criteria

1. Agent state is captured in <5 seconds (for typical state size)
2. All artifacts are hash-verified before finalize
3. Finalization is atomic — finalize.marker is ALWAYS the last file written
4. Works with Ledger up (finalized) AND Ledger down (spooled-only)
5. Ritual B can recover from Ritual A's output (round-trip verified)
6. Lease is released on clean handoff
7. DIARY.md is updated with session summary + handoff ID
8. No data loss — state.json captures everything needed for operational recovery

---

## Compatibility with Ritual B

Ritual A outputs exactly what Ritual B expects to consume:

| Ritual A Writes | Ritual B Reads |
|-----------------|----------------|
| state.json (critical) | Restores current_task, next_actions, blockers, team_status |
| manifest.json (critical) | Validates hashes, distinguishes critical vs non-critical |
| pointer.json (critical) | Locates artifacts, links to prev handoff |
| finalize.marker | Recovery prefers finalized dirs; required for clean recovery |
| spool.marker | Fallback for degraded recovery when no finalize.marker |
| diary_excerpt.md (optional) | Identity recovery context |

---

## Resolved Questions (per Steel Man review)

1. **Context pressure detection:** Separate concern. Supervisor (Layer 8) decides WHEN to call endsession.js. The script accepts `--trigger` and `--context-pressure` as inputs but does not measure them.
2. **prev_handoff_id chaining:** Prefer Ledger query (GET /handoff_current); fallback to local most-recent finalize.marker; null on first run.
3. **Retention cap:** Keep last N=10 finalized handoffs (configurable). Always preserve Ledger "current" + most recent spool-only. Never prune while Ledger unreachable unless >20 local dirs.
4. **Diary update:** Hybrid. Agent writes semantic summary before calling endsession. Script appends structured trace block (handoff_id, timestamps, trigger, status). Optional `--diary-note "..."` for agent-provided summary.

## Additional Guardrails (per Steel Man review)

- **Concurrency lock:** Per-agent filesystem lockfile. Only one endsession can run at a time per agent.
- **Handoff ID format:** `{agent}-{ISO_UTC}-{uuid4_short}` to prevent same-second collisions.
- **Atomic writes:** Write to temp dir, validate, then atomic rename to final dir.
- **Secrets redaction:** Denylist patterns (API keys, tokens) stripped from state.json before write. Configurable.
- **Ledger auth:** Require shared token for stage/finalize/lease endpoints (LEDGER_TOKEN env var).
- **Path allowlisting:** Artifact paths must resolve under configured roots (consistent with Ritual B).
- **Artifact path storage:** Ledger stores array of paths [local, shared] with host identity. Ritual B probes in order.
