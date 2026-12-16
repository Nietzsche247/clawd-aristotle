# NS-INFRA Track B — Merge/Shadow Execution Packet

**Prepared by:** Aristotle
**Date:** 2026-03-19
**Status:** REVIEW REQUIRED — do not execute until Aaron approves
**Approved decisions:** Option D (merge+shadow), publication law forward-only, goal check completed

---

## PRE-MERGE STATE (recorded as canonical truth)

### Goal Check: COMPLETED ✅
- **Event ID:** `01KM3M60RAT8NZ1TV0MBS9X6MK`
- **Alignment:** aligned
- **Events since last check:** 301 (cadence was 20 — severely overdue)
- **Goal:** "Build a multi-agent OS that survives compaction, enforces contracts via Ledger pointers, and prevents semantic drift through goal-anchored work."
- **Status:** Gates 1-3 operational. Track A closed. Track B diagnosed. No drift.

### 3002 (Production — becomes SHADOW)
- 13 active resources, 2 deprecated, 75 events
- DB: `ledger.db` (598KB)
- Last registration: 2026-02-24 (InfraNodus by Thales)
- Role: static resource registry, no governance activity

### 3003 (Staging — becomes CANONICAL)
- 1 resource (self-reference), 617+ events
- DB: `ledger-staging.db` (7.3MB)
- Active subsystems: context-recall, decision-replay, reconciler, stale-lease cleaner, change orders
- Role: governance engine, goal tracking, recovery, signals
- Embeddings: configured (kill-switchable), Ollama healthy

---

## MERGE PLAN

### Phase 1: Migrate Resources (3002 → 3003)

**What moves:** 13 active resource registrations from 3002's `registrations` table into 3003's `registrations` table.

| ID | Name | Type | Owner | Canonical Path |
|----|------|------|-------|----------------|
| 1 | ledger_service | service | daedalus | http://localhost:3002 → **UPDATE to http://localhost:3002** (will update post-cutover) |
| 2 | comms_hub_db | database | daedalus | C:\North_Star_Projects\comms-hub\ui\comms-hub.db |
| 4 | comms_hub_service | service | daedalus | http://localhost:3001 |
| 5 | daily_backup_cron | service | daedalus | C:\Users\aaron\clawd-aristotle\scripts\daily-backup.ps1 |
| 6 | data_correlation_tools_report | file | researcher | C:\bravo-team\reports\data-correlation-tools-2026-02-23.md |
| 7 | omni_calculator_project | config | plato | https://omnipoolsaz.com |
| 8 | omni_calculator_supabase_db | database | plato | https://xuwalxiznpdtvpczqokh.supabase.co |
| 9 | omni_calculator_repo | file | plato | C:\North_Star_Projects\OmniCalculator |
| 10 | omni_calculator_frontend | service | plato | https://omnipoolsaz.com |
| 11 | vault_canvas_generator | tool | daedalus | C:\Users\aaron\clawd-aristotle\scripts\generate-canvas.ps1 |
| 12 | command_context_v1 | tool | thales | C:\Users\aaron\clawd-thales\scripts\commands.ps1 |
| 13 | the_hunt_correlation_platform | config | aristotle | C:\bravo-team\shared\diagrams\ |
| 16 | infranodus_integration | api | thales | https://infranodus.com/api/v1/ |

**Method:** Daedalus writes a migration script that:
1. Reads all active registrations from 3002 via `GET /summary`
2. Re-registers each into 3003 via `POST /register` (with `force=true` to handle ID conflicts)
3. Logs a migration event: `event_type: "resource_migration", agent: "daedalus"`
4. Verifies count: 3003 should show 14 active resources (13 migrated + 1 existing)

**Skip:** Deprecated resources (webhook_test_resource, reactive_test_probe, comms_hub_database) — don't migrate dead weight.

### Phase 2: Hub Dependency Cutover

**Current Hub routing (server.js):**
```
Dashboard resource cards → GET http://localhost:3002/summary
Registry proxy /api/registry/* → localhost:3002
All governance proxies → localhost:3003
NorthStar dashboard → localhost:3003
```

**Target Hub routing (after merge):**
```
EVERYTHING → localhost:3003
```

**Specific changes in `C:\North_Star_Projects\comms-hub\ui\server.js`:**

1. **Line with `localhost:3002/summary`** — change to `localhost:3003/summary`
2. **Registry proxy block** (any routes proxying to port 3002) — change to 3003
3. **Constants already defined:**
   ```javascript
   const LEDGER_HOST = '127.0.0.1';
   const LEDGER_PORT = 3003;  // Already correct for governance
   ```
   Add a second constant or unify:
   ```javascript
   const REGISTRY_PORT = 3003;  // Was 3002, now unified
   ```

**Daedalus deliverable:** Single commit to `server.js` that changes all 3002 references to 3003. No logic changes — just port numbers.

### Phase 3: Shadow Mode for 3002

**Do NOT kill 3002 immediately.** Instead:

1. Keep 3002 running but make it **read-only** — modify ecosystem.config.js:
   ```javascript
   {
     name: 'ledger-shadow',  // Renamed from 'ledger'
     script: 'server.js',
     env: {
       NODE_ENV: 'shadow',
       PORT: '3002',
       READ_ONLY: 'true',  // Daedalus adds this guard
       // DB_PATH defaults to ledger.db (old prod data, frozen)
     },
   }
   ```

2. Add a `READ_ONLY` guard to `server.js` that rejects all POST/PUT/PATCH/DELETE with 405:
   ```javascript
   if (process.env.READ_ONLY === 'true') {
     app.use((req, res, next) => {
       if (['POST','PUT','PATCH','DELETE'].includes(req.method)) {
         return res.status(405).json({ error: 'Ledger is in read-only shadow mode', redirect: 'http://localhost:3003' });
       }
       next();
     });
   }
   ```

3. **Monitor for 2 weeks:** If nothing hits 3002, kill it. If something does, we find and fix the caller.

### Phase 4: Rename Canonical Instance

After shadow period (2 weeks, or when Aaron says go):

1. Stop both PM2 processes
2. Update ecosystem.config.js:
   - Remove `ledger-shadow` entry entirely
   - Rename `ledger-staging` to `ledger` 
   - Change port from 3003 to 3002 (optional — or keep 3003 and update all references)
3. Update env registry: single Ledger entry
4. Restart via PM2
5. Archive `ledger.db` (old prod) to `ledger-prod-archived-2026-03-19.db`

**Recommendation:** Keep port 3003 as canonical. Changing ports creates unnecessary risk. Just update the env registry and any hardcoded references.

---

## PUBLICATION-STATE LAW IMPLEMENTATION

### New Event Type: `artifact.published`

Add to Ledger's accepted event types:

```json
{
  "event_type": "artifact.published",
  "agent": "<who published>",
  "project_id": "<project>",
  "payload": {
    "artifact_name": "Track B Merge Execution Packet",
    "artifact_path": "C:\\Users\\aaron\\clawd-aristotle\\projects\\NS-INFRA-TRACK-B-MERGE-EXECUTION-PACKET.md",
    "artifact_type": "execution_packet",
    "lifecycle_state": "canonical",
    "reviewed_by": "aaron",
    "review_date": "2026-03-19",
    "supersedes": null,
    "decision_rationale": "Approved by Aaron for Track B execution"
  }
}
```

### Lifecycle States
```
draft → submitted → reviewed → canonical → superseded
```

### Enforcement Rule (Forward from Track B)
- **Track closure** requires: Ledger events proving each deliverable was published (`artifact.published`)
- **Defect closure** requires: Ledger event linking fix → validation → closure
- **Gate passage** requires: artifact pointers in the Ledger
- **Retroactive backfill:** Only for currently active/high-value artifacts, at discretion, not mandatory

### Implementation
The Ledger already accepts arbitrary `event_type` values — no schema change needed. The enforcement is **procedural** (Aristotle checks for publication events before closing tracks) not **technical** (Ledger doesn't block anything automatically). Technical enforcement is a future Track C or Track D item.

---

## CUTOVER SEQUENCE (ordered)

| Step | Action | Owner | Prereq |
|------|--------|-------|--------|
| 0 | ✅ Goal check recorded | Aristotle | Done |
| 1 | Aaron reviews and approves this packet | Aaron | This document |
| 2 | Daedalus writes + tests migration script (resource transfer 3002→3003) | Daedalus | Step 1 |
| 3 | Daedalus runs migration script, verifies 14 resources on 3003 | Daedalus | Step 2 |
| 4 | Daedalus adds READ_ONLY guard to server.js | Daedalus | Step 2 (parallel) |
| 5 | Daedalus updates Hub server.js: all 3002 refs → 3003 | Daedalus | Step 3 |
| 6 | PM2 restart: ledger-staging (canonical), ledger renamed to ledger-shadow (read-only) | Thales | Steps 3-5 |
| 7 | Smoke test: Hub dashboard loads, resources visible, governance routes work | Aristotle | Step 6 |
| 8 | Log `artifact.published` event for this packet + Track B diagnosis | Aristotle | Step 7 |
| 9 | Update env registry: single Ledger entry | Aristotle | Step 7 |
| 10 | Monitor shadow (3002) for 2 weeks | Thales | Step 6 |
| 11 | Kill shadow, archive old DB, rename canonical | Thales | Step 10 + Aaron approval |

---

## RISK ASSESSMENT

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Hub breaks during port switch | Low | High | Single commit, easy revert. Test locally before PM2 restart. |
| Something still hits 3002 after cutover | Medium | Low | Shadow mode returns 405 with redirect — caller is identified, we fix it |
| Resource ID conflicts during migration | Low | Medium | Use `force=true` on registration. Verify counts after. |
| Stale lease cleaner races during restart | Low | Low | Clean restarts clear lease state naturally |
| Publication law creates overhead | Low | Medium | Forward-only, procedural enforcement. No automation tax yet. |

---

## ACCEPTANCE CRITERIA

- [ ] 3003 shows all 14 resources (13 migrated + 1 existing)
- [ ] Hub dashboard loads with correct resource cards from 3003
- [ ] All governance routes (/api/system-status, /recovery/bootstrap, etc.) still work
- [ ] 3002 returns 405 on write attempts
- [ ] `artifact.published` event logged for this packet
- [ ] Goal check no longer shows overdue
- [ ] Env registry updated to single Ledger entry

---

**AWAITING YOUR REVIEW, AARON.** No execution until you approve.
