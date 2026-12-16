# Ritual B — Recovery Protocol Spec

*Author: Aristotle | Date: 2026-02-27 | Status: DRAFT — pending Steel Man review*

---

## Purpose

Turn compaction/restart from a crisis into a non-event. When any agent wakes up fresh, Ritual B gives them deterministic recovery in <30 seconds.

---

## Trigger

Any of:
- Agent session starts (fresh boot)
- Post-compaction wake
- Explicit recovery request
- Degraded mode detection

---

## The Recovery Sequence

```
STEP 1: QUERY LEDGER
  GET http://localhost:3002/handoff_current
  → Returns: { handoff_id, agent, pointer_path, finalized_at_utc }
  → If Ledger unreachable: GOTO STEP 1b (degraded mode)

STEP 2: PULL ARTIFACTS
  Read pointer.json from artifact path:
    Primary:   Z:\clawd\{agent}\{handoff_id}\pointer.json
    Fallback:  C:\clawd\{agent}\{handoff_id}\pointer.json
  Read state.json from same path
  Read manifest.json from same path

STEP 3: VALIDATE HASHES
  For each file in manifest.json:
    Compute sha256
    Compare against manifest_hash
  If ANY hash mismatch: FLAG but continue (log warning, don't block recovery)

STEP 4: RESTORE CONTEXT
  From state.json extract:
    - current_task
    - next_actions[]
    - blockers[]
    - team_status{}
    - active_project
  Write to agent's STATE.md (merge, don't overwrite personality sections)

STEP 5: CONFIRM LEASE
  GET http://localhost:3002/leases?agent={agent_id}
  → Is lease active? Who holds it? Is renewal needed?
  → If expired: acquire new lease

STEP 6: RESUME
  Agent reads SOUL.md + restored STATE.md + recent DIARY.md
  Agent has full operational context
  Log recovery event to Ledger:
    POST /events { event_type: "recovery", agent, handoff_id, hash_status }
```

---

## Degraded Mode (Step 1b)

When Ledger is unreachable:

```
STEP 1b: LOCAL SPOOL RECOVERY
  Scan C:\clawd\{agent}\ for most recent directory
  Look for finalize.marker — if present, this was a clean handoff
  If no finalize.marker, look for spool.marker (local-only, unfinalized)
  Load pointer.json from best available
  Validate manifest hashes
  Proceed to STEP 4 with degraded flag
  Log: "RECOVERED IN DEGRADED MODE — Ledger unavailable"
```

---

## Implementation Plan

### Phase 1: Prerequisites (Thales)
- [ ] Restart Ledger service (port 3002) — currently down
- [ ] Verify `handoff_current` endpoint exists and returns data
- [ ] Verify lease query endpoint works
- [ ] Create artifact directory structure: `C:\clawd\{agent}\` for all 5 local agents
- [ ] Create `Z:\clawd\` shared path (or confirm network share)

### Phase 2: Bootstrap Script (Daedalus)
- [ ] Write `recovery.js` — Node.js script that executes Steps 1-6
- [ ] Accept `--agent` parameter (default: detect from workspace path)
- [ ] Accept `--degraded` flag to force local-only recovery
- [ ] Output: structured JSON summary of recovery result
- [ ] Exit codes: 0=clean, 1=degraded-success, 2=failed

### Phase 3: Integration (Daedalus + Thales)
- [ ] Hook `recovery.js` into each agent's BOOTSTRAP.md / session start
- [ ] Add recovery event type to Ledger schema
- [ ] Wire `/healthfacts` endpoint to report last recovery status
- [ ] Add recovery timestamp to dashboard Family view

### Phase 4: Testing (Steel Man reviews, Thales executes)
- [ ] Test: clean recovery with valid artifacts
- [ ] Test: recovery with Ledger down (degraded mode)
- [ ] Test: recovery with corrupted hash (should warn, not block)
- [ ] Test: recovery with no prior handoff (first-ever boot)
- [ ] Test: recovery after actual compaction event

---

## Acceptance Criteria

1. Agent can recover full operational context in <30 seconds
2. Recovery works with Ledger up (clean) AND Ledger down (degraded)
3. Hash validation catches corruption but doesn't block recovery
4. Recovery event is logged to Ledger (when available)
5. No manual intervention required — fully automatic
6. Works for all 5 local agents (Aristotle, Daedalus, Thales, Steel Man, Researcher)

---

## Dependencies

- Ritual A (End Session) must have run at least once to create artifacts
- For first-ever boot with no artifacts: recovery script gracefully reports "no prior handoff" and agent starts fresh
- Ledger schema must support `handoff_current` view and `recovery` event type

---

## Open Questions for Steel Man

1. Should hash mismatch be a hard fail or soft warning? (Spec says soft — defend or challenge)
2. Is Z:\ path realistic for our current network setup, or should we use Tailscale paths?
3. Should degraded recovery auto-retry Ledger connection on a timer?
4. What's the right behavior when multiple handoff directories exist but none have finalize.marker?
