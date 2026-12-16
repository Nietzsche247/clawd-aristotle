# NS-INFRA-TRACK-A — Repair Packet

**Author:** Aristotle
**Date:** 2026-03-18
**Status:** APPROVED FOR EXECUTION
**Approved by:** Aaron (2026-03-18 17:57 MST)
**Scope:** Tier 1 (root cause fix) + Tier 2 (durability + WAL cleanup)
**Excluded:** Tier 3 (better-sqlite3 migration — future work)

---

## ROOT CAUSE (CONFIRMED)

`db.export()` invalidates any open sql.js prepared statement. Service files hold prepared statements across `await` boundaries. When another service's mutation triggers `_persist()` → `db.export()` during the yield, the held statement is invalidated → "disk I/O error".

**Reproduction:** `C:\temp\sqljs-exact-repro.js` — Pattern B proves the failure; Pattern C proves the safe pattern.

---

## REPAIR 1: Service File Refactor (Tier 1 — Root Cause Fix)

### Rule
**No prepared statement may survive an `await`.** Every `db.prepare()` call must follow the StatementCompat pattern: prepare → bind → step → getAsObject/free — all in one synchronous block. No reuse across loop iterations that contain async calls.

### File: `services/context-recall.js`

**Bug location:** Line 433 in `readNewUnrecalledEvents()`
```javascript
// CURRENT (BROKEN):
const hasRecovery = db.prepare('SELECT 1 AS yes FROM events WHERE recovery_id = ? LIMIT 1');
const out = [];
for (const row of rows) {
  if (inFlight.has(row.event_id)) continue;
  const { recovery_id } = makeRecallDedupe(row.event_id);
  if (hasRecovery.get(recovery_id)) continue;  // reuses prepared stmt across iterations
  out.push(row);
  if (out.length >= CONTEXT_RECALL_BATCH_SIZE) break;
}
// hasRecovery is never explicitly freed
```

**Fix:** Use fresh prepare/free per check, matching StatementCompat pattern:
```javascript
// FIXED:
const out = [];
for (const row of rows) {
  if (inFlight.has(row.event_id)) continue;
  const { recovery_id } = makeRecallDedupe(row.event_id);
  const stmt = db.prepare('SELECT 1 AS yes FROM events WHERE recovery_id = ? LIMIT 1');
  let exists = false;
  try {
    stmt.bind([recovery_id]);
    exists = stmt.step();
  } finally {
    stmt.free();
  }
  if (exists) continue;
  out.push(row);
  if (out.length >= CONTEXT_RECALL_BATCH_SIZE) break;
}
```

**Note:** This function (`readNewUnrecalledEvents`) is synchronous and called before async work, so the reuse within the loop is technically safe in isolation. BUT the prepared statement is created at function scope and could be held if the function were refactored. The fix applies defense-in-depth: always prepare/free in the tightest possible scope.

**Additional audit required:** Scan the entire file for any other raw `db.prepare()` that could survive an async boundary. The `findLedgerCorrelations()` function (line ~115) uses `db.prepare().all()` which completes synchronously — safe. But verify no other patterns exist.

### File: `services/decision-replay.js`

**Bug location:** `buildDecisionReplayPayload()` (line ~157)
```javascript
// CURRENT (BROKEN pattern):
const gateEvents = queryGateEvents(db, project, gate);        // sync DB read
// ... processing ...
const [relatedSignals, relatedNodes, relatedCommits] = await Promise.all([
  Promise.resolve(findRelatedSignals(db, project, gate, handoffIds)),  // sync DB read wrapped in Promise
  searchInfraNodus(gate).catch(() => []),                               // ASYNC HTTP
  searchGit(gate).catch(() => [])                                       // ASYNC exec
]);
```

**Risk:** `findRelatedSignals()` is wrapped in `Promise.resolve()` so it executes synchronously before the await. The DB reads in `queryGateEvents` and `findRelatedSignals` use `.all()` which completes and frees synchronously. This is likely safe, BUT:

**`runDecisionReplayPass()`** (line ~218) has this pattern:
```javascript
for (const row of candidates) {
  // ... sync DB checks ...
  const existing = db.prepare('SELECT event_id FROM events WHERE recovery_id = ? LIMIT 1').get(dedupe.recovery_id);
  if (existing) continue;
  const payload = await buildDecisionReplayPayload({ db, gateId, projectId });  // ASYNC!
  // ... then:
  logEvent(db, payload);  // triggers _persist → db.export()!
  await postCommsSummary(gateId, payload);  // ASYNC!
}
```

The `db.prepare(...).get()` call uses StatementCompat which is safe (prepare/get/free atomic). But the loop structure means: read → await → write → await → read (next iteration). The reads and writes all go through StatementCompat (safe), but verify there are no raw prepare() calls hiding in helper functions.

**Fix:** Audit all helper functions called from the async loop. Ensure every `db.prepare()` follows prepare/use/free-in-one-block. Convert any that don't.

### File: `services/embeddings.js`

**Audit required.** Check for same pattern.

### File: `server.js` (reconciler, GATE2 spool, infranodus, HTTP handlers)

**Audit required.** The reconciler uses `db.prepare()` extensively. Verify all statements are freed before any async yield. HTTP handlers are request-scoped and synchronous — likely safe but confirm.

### File: `infranodus/ingest.js` (or wherever infranodus service lives)

**Audit required.** Check for raw prepare() across await boundaries.

---

## REPAIR 2: Atomic Persistence (Tier 2a — Durability Fix)

### Current (unsafe):
```javascript
_persist() {
  const data = this._db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}
```

A crash/kill mid-write leaves a partial/corrupt DB file.

### Fix:
```javascript
_persist() {
  const data = this._db.export();
  const tmpPath = DB_PATH + '.tmp';
  fs.writeFileSync(tmpPath, Buffer.from(data));
  fs.renameSync(tmpPath, DB_PATH);  // atomic on same filesystem
}
```

**Why this works:** `renameSync` is atomic on the same filesystem (POSIX guarantee; Windows NTFS provides this for same-volume renames). Either the old file exists or the new one does — never a partial state.

**Optional enhancement:** Add `fs.fsyncSync(fd)` before rename for maximum durability (ensures data hits disk before the rename). This adds latency but guarantees no data loss on power failure:
```javascript
_persist() {
  const data = this._db.export();
  const tmpPath = DB_PATH + '.tmp';
  const fd = fs.openSync(tmpPath, 'w');
  fs.writeSync(fd, Buffer.from(data));
  fs.fsyncSync(fd);
  fs.closeSync(fd);
  fs.renameSync(tmpPath, DB_PATH);
}
```

**Decision for implementor:** Use the simpler version (writeFileSync + renameSync) unless Aaron specifically wants fsync. The rename alone prevents partial-file corruption.

---

## REPAIR 3: Remove Fake WAL (Tier 2b — Config Cleanup)

### Current (misleading):
```javascript
// In initDb():
db.pragma('journal_mode = WAL');
```

This sets WAL mode on sql.js's in-memory WASM VFS. No real WAL files are created. The PRAGMA is nominal and misleading.

### Fix:
```javascript
// In initDb():
// WAL is not meaningful for sql.js in-memory mode.
// Persistence is handled by db.export() + writeFileSync.
// Set journal_mode to MEMORY (matches actual behavior).
db.pragma('journal_mode = MEMORY');
```

Also remove `checkpointWalIfPresent()` function entirely — it's dead code (no WAL files ever exist).

**Alternative:** `journal_mode = OFF` is also valid since sql.js doesn't use the journal at all. `MEMORY` is preferred because it's more explicit about what's happening.

---

## REGRESSION PROOF REQUIREMENTS

After patching, the following must pass:

### Test 1: Original repro eliminated
Run `C:\temp\sqljs-exact-repro.js` (or equivalent) modified to use the new service patterns. Confirm Pattern B no longer applies because no statement is held across export.

### Test 2: Background services coexist cleanly
Start ledger-staging (port 3003) with all background services enabled. Let it run for 5+ minutes. Confirm:
- Zero "disk I/O error" in PM2 error logs
- Reconciler runs successfully
- Context-recall runs without errors
- Decision-replay runs without errors
- InfraNodus passes complete or gracefully defer

### Test 3: No remaining raw prepare/reuse-across-await patterns
Automated grep/audit:
```bash
# Must return zero results after fix:
grep -n "db.prepare" services/*.js | grep -v ".all()" | grep -v ".get()" | grep -v ".run()"
```
Any `db.prepare()` that isn't immediately chained with `.all()`, `.get()`, or `.run()` needs manual verification that it's freed before any `await`.

### Test 4: Persistence/restart/recovery still pass
1. `pm2 restart ledger-staging` → process comes back online
2. `curl http://127.0.0.1:3003/api/recovery/bootstrap?agent=aristotle` → integrity: OK
3. `curl http://127.0.0.1:3003/api/system-status` → ledger_health: healthy
4. Verify `.tmp` file does not persist after successful write (atomic rename cleaned up)
5. Kill process mid-write (optional stress test) → restart → DB intact

### Test 5: Event count preserved
Before and after patch, `total_events` count from `/api/recovery/bootstrap` must match (no data loss during migration).

---

## TEAM ASSIGNMENT

| Agent | Owns |
|-------|------|
| **Daedalus** | Implement all three repairs. Audit all service files for raw prepare() patterns. Write regression tests. |
| **Thales** | Run regression proof suite after Daedalus commits. Verify PM2 restart, recovery endpoints, 5-min soak test. |
| **Aristotle** | Review Daedalus's patches against this packet. Final sign-off. |
| **Steel Man** | Available if Daedalus finds ambiguous patterns during audit. |

---

## CONSTRAINTS

- Do NOT migrate to better-sqlite3 (Tier 3 excluded)
- Do NOT change the DB schema
- Do NOT change the service intervals or logic — only the statement lifecycle
- Do NOT change any HTTP API behavior
- Commit message format: `fix(ledger): NS-INFRA-TRACK-A — [description]`
- All changes in ONE commit for clean revert if needed

---

## FILES TO MODIFY

| File | Changes |
|------|---------|
| `db.js` | `_persist()` → atomic write (temp+rename). Remove `checkpointWalIfPresent()`. Change WAL → MEMORY. |
| `services/context-recall.js` | Refactor `readNewUnrecalledEvents()` line 433 — prepare/free per iteration. Audit all prepare() calls. |
| `services/decision-replay.js` | Audit all prepare() calls in async paths. Fix any held-across-await patterns. |
| `services/embeddings.js` | Audit for same pattern. |
| `server.js` | Audit reconciler, GATE2 spool, infranodus ingest, HTTP handlers for raw prepare() across await. |
| `infranodus/ingest.js` | Audit for same pattern. |
