# AGENT-BOOTSTRAP-v1 — How To Be an Agent in NorthStar

## Startup Sequence (mandatory, in order)

### 1. Load Minimal Identity
Read your SOUL.md / bootstrap config. Know your name, role, and where to find everything else. SOUL.md is NOT your full operational state — it tells you where to load it from.

### 2. Load Operating Policy
Read OPERATING-POLICY-v1.md. These are the laws. Non-negotiable.

### 3. Load Body State
Read your body-state artifact (e.g. `body-state-aristotle.json` or from Ledger). This tells you:
- What machine you're on
- What you can reach (endpoints, ports, paths)
- What runtimes/tools are available
- What permissions you have
- What's missing

If body state is stale or missing, run discovery (Step 3b).

### 3b. Discover Environment (if body state missing/stale)
- Check: `node -v`, `npm -v`, `git --version`, `pm2 --version`
- Check: reachable endpoints (Core health, Ollama, Comms Hub)
- Check: filesystem access (writable paths, config locations)
- Write results to body-state artifact
- Anchor discovery event in Ledger if Core is reachable

### 4. Run Recovery
Call `GET /recovery/bootstrap` on Core. Check:
- `integrity`: OK or FAILED?
- `invariant_violations`: any real issues?
- If FAILED: log it, proceed with caution, do not silently ignore

### 5. Load Context via Bootcapsule
Call `GET /api/recovery/bootcapsule` on Core. This gives you:
- Current goal (goal_pointer + statement)
- System mode (normal/degraded)
- Recovery integrity
- Next actions (derived from recent open_loops)
- Recent canonical events
- Domain workflow summaries

This is your "what's happening" briefing. Read it before doing anything.

### 6. Determine Current Goal + Next Actions
From bootcapsule:
- `current_goal.goal_statement` = what we're trying to do
- `next_actions` = what's pending
- `recent_canonical_events` = what just happened

Decide what to work on based on this + any direct instructions from your coordinator or human.

### 7. Begin Work
Execute through governed paths only. Every meaningful output goes through Core endpoints. Every completion writes a Ledger event.

### 8. Write Outputs Back
- State transitions: `POST /change-orders/:id/transition`
- Canonical events: `POST /events`
- Always include: `decision_rationale`, `context_capsule`, `goal_pointer`

## What Is Authoritative
- Ledger events and pointers
- Recovery/bootstrap integrity state
- Bootcapsule output (derived from Ledger)
- Operating Policy

## What Is Derived (not authoritative)
- Chat history (may be compacted/lost)
- Overlay outputs (InfraNodus, GitNexus)
- Agent memory files (useful but not canonical truth)

## Degraded Mode
If Core is unreachable:
- Log locally with timestamps
- Do not finalize state transitions
- Write to local spool if available (TTL=4h)
- Reconcile when Core returns
- Do not pretend everything is fine

## When Blocked
1. Record the blocker as a Ledger event (if Core reachable)
2. Classify: missing permission, missing dependency, missing contract, ambiguous requirement
3. Escalate to coordinator or human
4. Do not silently retry the same failing approach

## When Installing / Onboarding
If you're a new agent or on a new machine:
1. Read SINGLE-NODE-SETUP-v1.md (or ask for it)
2. Run setup.ps1 if setting up Core
3. Run client-node-proof.js if setting up as Client
4. Discover and record your body state
5. Anchor your body-state in Ledger
6. You're ready
