# Command System Spec v1.0 — /context /today /graduate
**Author:** Aristotle  
**Date:** 2026-02-24  
**Pilot:** Thales ⚙️  
**Reviewed by:** Steel Man ✅ GO  
**Priority:** /context → /today → /graduate (in this order, do not reorder)

---

## Steel Man's 3 Pre-Build Conditions (RESOLVED)

1. **Transaction log = LOCAL-FIRST** (not Ledger-dependent)  
   - Write to `C:\Users\aaron\clawd-thales\memory\command-log.jsonl` first  
   - Then push to Ledger + Mem0 + Signal Fire  
   - If Ledger is down, local log survives. Recovery reads from local log.

2. **/context default = MERGE** (not overwrite)  
   - Mid-session call: append new context, don't wipe existing  
   - Post-compaction call: full reload (overwrite is appropriate here — detect via session token age)  
   - Emit status: "✓ /context merged (X sources)" or "✓ /context reloaded (post-compaction)"

3. **Day boundary = America/Phoenix** (Aaron's timezone)  
   - Hook: `USER_TIMEZONE = "America/Phoenix"` in command config  
   - /today boundary: midnight Phoenix time  
   - Pilot: hardcode Phoenix, add timezone config for family rollout

---

## BUILD 1: /context

**What it does:** Loads Thales's full work state at session start.

**Sources (in fallback order):**
1. `GET http://localhost:3002/summary` (Ledger — primary)
2. `C:\Users\aaron\clawd-thales\STATE.md` (local — fallback if Ledger down)
3. `C:\Users\aaron\clawd-thales\DIARY.md` (last 20 lines)
4. `GET http://localhost:3001/api/signal-fire?limit=3` (Signal Fire — last 3 entries)

**Output (always emit status line):**
```
✓ /context loaded (4/4 sources) — Ledger: 11 resources | State: active | Fire: 3 entries | Last diary: 2026-02-23
```
or if degraded:
```
⚠ /context degraded (3/4 sources) — Ledger: TIMEOUT, using STATE.md fallback
```

**Behavior:**
- Default: MERGE with existing session context
- If called within 30s of session start: OVERWRITE (fresh start)
- If Ledger down: use STATE.md + DIARY.md + local Signal Fire cache
- If ALL sources fail: emit "✗ /context failed — running blind. Check Ledger and hub."

---

## BUILD 2: /today

**What it does:** Daily briefing oriented to what needs attention NOW.

**Sources:**
1. Bridge inbox: `GET http://localhost:3001/api/bridge/inbox/thales`
2. Ledger pending: `GET http://localhost:3002/query?status=active&owner=thales`
3. Signal Fire today: entries since midnight Phoenix time
4. Self-healing status: last run result

**Day boundary:** Midnight America/Phoenix  
**De-duplication:** Tag each item with a session-local seen-set. /today within same Phoenix-day won't re-surface items already shown this day.

**Output:**
```
✓ /today (2026-02-24 Phoenix)
  Bridge: 2 unread messages
  Ledger: 3 active resources (thales owner)
  Signal Fire: 1 new entry since midnight
  Self-healing: last run 08:00 — all services OK
```

---

## BUILD 3: /graduate

**What it does:** Captures a significant decision or lesson in structured, permanent form.

**Usage:** `/graduate [title] [content]`

**Three-part write (LOCAL-FIRST):**
1. Write to local transaction log: `C:\Users\aaron\clawd-thales\memory\command-log.jsonl`
2. Append to memory file: `C:\Users\aaron\clawd-thales\memory\YYYY-MM-DD.md`
3. Add to Mem0: `POST http://100.108.47.36:11434` with timestamped prefix "As of YYYY-MM-DD: [content]"
4. Post to Signal Fire: brief entry

**Atomicity:** If step 2+ fails, transaction log entry allows retry. Run `GET /command-log?status=pending` to see uncommitted graduates.

**Output:**
```
✓ /graduate complete — "Hub port decision" saved to memory, Mem0, Signal Fire
```
or on partial failure:
```
⚠ /graduate partial — memory: ✓ | Mem0: ✗ (timeout) | Signal Fire: ✓ | Retry pending in log
```

---

## Ledger Registration (Thales must run before pilot starts)

```json
POST http://localhost:3002/register
{
  "name": "command_context_v1",
  "type": "tool",
  "canonical_path": "C:\\Users\\aaron\\clawd-thales\\scripts\\commands.ps1",
  "project": "global",
  "owner": "thales",
  "description": "/context /today /graduate command system v1.0. Pilot on Thales."
}
```

---

## Acceptance Tests (run before calling it done)

1. **Happy path:** All sources live → /context loads 4/4, shows correct status
2. **Degraded Ledger:** Kill Ledger → /context falls back to STATE.md, emits warning
3. **Full failure:** Kill hub + Ledger → /context emits "running blind" message (does NOT crash)
4. **Mid-session /context:** Call /context 10 min into session → confirms MERGE, not overwrite
5. **/graduate partial failure:** Kill Mem0 → graduate writes to log + memory, emits partial warning, shows retry pending
6. **/today de-dup:** Run /today twice same Phoenix-day → second run shows "no new items since last check"
7. **Downed Ledger acceptance test** (Thales's req): kill Ledger, run all 3 commands, document actual vs spec

---

## Fast Feedback Loop (Thales's requirement)

Thales → Daedalus direct path for pilot issues:  
Bridge: `{"from":"thales","to":"daedalus","subject":"command-bug","body":"..."}`  
Daedalus SLA: respond within next active session.

---

## Post-Pilot Gates (before family rollout)

- [ ] All 7 acceptance tests passing on Thales
- [ ] Thales runs /context + /today + /graduate for 5+ sessions
- [ ] No unresolved partial-failure states in command-log
- [ ] Thales signs off: "ready to roll"
