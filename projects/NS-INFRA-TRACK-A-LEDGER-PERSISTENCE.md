# NS-INFRA-TRACK-A — Ledger Persistence / Runtime Hardening

**Author:** Aristotle
**Date:** 2026-03-18
**Status:** DIAGNOSIS COMPLETE — Pending Steel Man review
**Priority:** 1 (deepest wound)

---

## EXACT PERSISTENCE MODEL SUMMARY

### File
`C:\North_Star_Projects\ledger\db.js`

### Architecture

```
┌─────────────────────────────────────────────────┐
│                  Node.js Process                │
│  (single-threaded event loop)                   │
│                                                 │
│  ┌───────────────────────────────────────────┐  │
│  │         sql.js (WASM SQLite)              │  │
│  │    Entire DB loaded into memory           │  │
│  │    as Uint8Array via SQL.Database(raw)     │  │
│  └──────────────┬────────────────────────────┘  │
│                 │                                │
│  ┌──────────────▼────────────────────────────┐  │
│  │         DbCompat wrapper                  │  │
│  │  _db: sql.js Database instance            │  │
│  │  _txDepth: transaction nesting counter    │  │
│  │  _dirty: mutation flag                    │  │
│  └──────────────┬────────────────────────────┘  │
│                 │ on every mutation              │
│  ┌──────────────▼────────────────────────────┐  │
│  │  _markDirtyAndPersist()                   │  │
│  │    → if _txDepth === 0:                   │  │
│  │      → _persist()                         │  │
│  │        → db.export()  [WASM: serialize    │  │
│  │          entire DB to Uint8Array]          │  │
│  │        → fs.writeFileSync(DB_PATH, buf)   │  │
│  │          [full file overwrite]             │  │
│  └───────────────────────────────────────────┘  │
│                                                 │
│  5 CONCURRENT ASYNC SERVICES sharing            │
│  the SAME DbCompat singleton via getDb()        │
│                                                 │
│  ┌─────────────────┐  ┌──────────────────────┐  │
│  │ context-recall   │  │ decision-replay      │  │
│  │ interval: 60s    │  │ interval: 300s       │  │
│  │ reads + writes   │  │ reads + writes       │  │
│  └─────────────────┘  └──────────────────────┘  │
│  ┌─────────────────┐  ┌──────────────────────┐  │
│  │ reconciler       │  │ infranodus ingest    │  │
│  │ interval: 60s    │  │ periodic             │  │
│  │ reads + writes   │  │ reads + writes       │  │
│  └─────────────────┘  └──────────────────────┘  │
│  ┌─────────────────┐                            │
│  │ GATE2 spool     │  + HTTP API handlers       │
│  │ interval: 15min │  (reads + writes on        │
│  │ reads + writes  │   every inbound request)   │
│  └─────────────────┘                            │
└─────────────────────────────────────────────────┘
```

### Init Sequence (line ~217, `initDb()`)

1. `checkpointWalIfPresent()` — tries to checkpoint WAL using Node native `DatabaseSync` if a `.db-wal` file exists. **Dead code in practice** — sql.js never creates WAL files.
2. `initSqlJs()` — loads WASM SQLite engine.
3. `fs.readFileSync(DB_PATH)` — reads **entire DB file** into memory.
4. `new SQL.Database(raw)` — loads file contents into sql.js WASM memory.
5. `db.pragma('journal_mode = WAL')` — sets WAL mode on the **in-memory** DB. Since sql.js doesn't interact with the real filesystem for journal management, this PRAGMA is **nominal only** — no real WAL behavior.
6. `db.pragma('foreign_keys = ON')`
7. `initSchema(db)` + `ensureEmbeddingsSchemaInternal(db)` — DDL, triggers persist.

### Every Mutation Path

Every method that mutates the DB calls `_markDirtyAndPersist()`:
- `StatementCompat.run()` → `dbCompat._markDirtyAndPersist()`
- `DbCompat.exec(sql)` → if `looksLikeMutation(sql)` → `_markDirtyAndPersist()`
- `DbCompat.run(sql, params)` → `_markDirtyAndPersist()`
- Inside `transaction()`: persist deferred until `COMMIT`, then `_persist()` fires once.

### `_persist()` — The Critical Function

```javascript
_persist() {
  const data = this._db.export();                    // WASM serialization — synchronous
  fs.writeFileSync(DB_PATH, Buffer.from(data));      // Full file overwrite — synchronous
}
```

For `ledger-staging.db` at 7.3MB, this means:
- WASM serializes 7.3MB of in-memory DB to Uint8Array (CPU-bound, synchronous)
- Node writes 7.3MB to disk atomically (synchronous, blocks event loop)
- This happens **on every single mutation outside a transaction**

---

## IS WAL REAL OR NOMINAL?

**NOMINAL / MISLEADING.**

Evidence:
1. `PRAGMA journal_mode = WAL` is set during `initDb()` — ✅ confirmed in code
2. No `.db-wal` or `.db-shm` files exist on disk — ✅ confirmed by filesystem check
3. sql.js operates entirely in-memory via WASM virtual filesystem — it does not create real WAL files
4. `checkpointWalIfPresent()` checks for WAL files at startup but never finds any — dead code path
5. All persistence is through `db.export()` + `writeFileSync()` — full-file serialization, not incremental WAL appends

**Verdict:** The WAL PRAGMA is applied to sql.js's internal WASM virtual filesystem, not to the real filesystem. It has no effect on durability, no effect on concurrent access patterns, and actively misleads anyone reading the code or PRAGMA output into thinking WAL-mode protections exist. It should be removed or switched to `journal_mode = MEMORY` or `journal_mode = OFF` to accurately reflect reality.

---

## WHAT EXACT OVERLAP CONDITIONS PRODUCE THE FAILURE?

### The Core Race

Node.js is single-threaded, but `async/await` yields control between microtasks. The sequence:

1. **Service A** (e.g., context-recall) calls `db.prepare(sql).get()` → enters sql.js WASM
2. Service A's query triggers an `await` somewhere upstream (e.g., HTTP fetch to InfraNodus, Ollama, or Signal Fire)
3. **Control yields** to the event loop
4. **Service B** (e.g., reconciler) runs, calls `db.run(mutation)` → triggers `_markDirtyAndPersist()` → calls `this._db.export()` — synchronous WASM call that serializes internal state
5. `fs.writeFileSync()` executes — blocks event loop, writes 7.3MB
6. Control returns to Service A, which resumes its sql.js prepared statement
7. **The in-memory DB state may have changed** between A's prepare and A's step/getAsObject — sql.js WASM internal pointers may be invalidated

### Why "disk I/O error"?

sql.js's WASM layer uses a virtual filesystem (VFS). When `db.export()` serializes the entire database, it may temporarily invalidate or reorganize the VFS state. A concurrent read hitting the WASM VFS during or immediately after export sees inconsistent state and reports it as `SQLITE_IOERR` — which surfaces as the bare "disk I/O error" string.

This is **not a real disk I/O failure**. It's sql.js's WASM reporting that its internal virtual filesystem is in an unexpected state. This explains:
- Why DB files pass `PRAGMA integrity_check` → OK (files are fine, the runtime state was the problem)
- Why the error is persistent (every background pass cycle hits the same race)
- Why a machine reboot clears it (fresh process, clean WASM state, no accumulated VFS corruption)
- Why PM2 restart alone didn't fix it (if PM2 restarted without fully killing the old process, or if the DB file was written during a bad state)

### Aggravating Factor: Export Frequency

Every single mutation triggers a 7.3MB full-file serialize + write. With 5+ background services running at 60-300s intervals, all reading AND writing, the probability of an export/read overlap grows over time. The longer the process runs, the more likely the race manifests — consistent with the failure pattern (errors accumulated over days/weeks, not immediate).

---

## IS THE CURRENT MODEL FUNDAMENTALLY SAFE?

**NO. The current model is fundamentally wrong for this runtime pattern.**

The combination of:
- In-memory sql.js with WASM VFS
- Full DB export on every mutation
- 5+ concurrent async services sharing a singleton DB instance
- No serialization, no mutex, no write queue

...is architecturally unsound. It worked "well enough" when mutation frequency was low and only HTTP handlers were touching the DB. The addition of 5 background services with 60-second loops created a concurrency pattern that sql.js was never designed for.

This is not fixable with serialization alone (though serialization would reduce the window). The fundamental issue is that sql.js + full-file export is the wrong persistence model for a server with concurrent background services.

---

## RANKED REPAIR OPTIONS

### Option 1: Replace sql.js with better-sqlite3 (RECOMMENDED)
**Risk:** Low-Medium | **Effort:** Medium | **Durability:** Permanent fix

Replace the sql.js in-memory model with `better-sqlite3`, a native C SQLite binding that:
- Operates directly on the filesystem (real WAL mode, real concurrent reads)
- Does not require full-DB export — mutations are written incrementally
- Supports WAL mode properly (concurrent readers + single writer without conflict)
- Is synchronous and single-threaded-safe by design
- Is the standard SQLite binding for Node.js servers

**What changes:**
- `db.js` rewritten: remove `DbCompat`, `StatementCompat`, `_persist()`, `_markDirtyAndPersist()`, `initSqlJs`
- Replace with `const Database = require('better-sqlite3'); const db = new Database(DB_PATH)`
- WAL mode becomes real — `db.pragma('journal_mode = WAL')` now creates actual WAL files
- `prepare/run/get/all` work natively — no compatibility layer needed
- `_persist()` disappears entirely — mutations are written to disk by SQLite itself
- `transaction()` uses better-sqlite3's native `db.transaction(fn)`
- `checkpointWalIfPresent()` becomes a real WAL checkpoint

**Why recommended:**
- Eliminates the root cause entirely (no more export/serialize/overwrite cycle)
- WAL becomes real, not nominal
- Battle-tested in production Node.js servers
- API is nearly identical to the current `DbCompat` wrapper — migration is straightforward
- Performance improves dramatically (no 7.3MB serialize per mutation)

### Option 2: Write mutex / serialization queue
**Risk:** Low | **Effort:** Low | **Durability:** Band-aid (reduces window, doesn't eliminate root cause)

Add an async mutex around all DB operations:
```javascript
const { Mutex } = require('async-mutex');
const dbMutex = new Mutex();

// Wrap every DB operation:
async dbOperation(fn) {
  return dbMutex.runExclusive(() => fn(db));
}
```

**Pros:** Quick to implement, reduces race window significantly.
**Cons:** Still uses full-file export model. Still 7.3MB per mutation. Serializes ALL DB access (reads and writes), reducing throughput. Doesn't fix the WAL lie. Band-aid, not cure.

### Option 3: Batched/debounced persistence
**Risk:** Medium | **Effort:** Low-Medium | **Durability:** Mitigation, not fix

Instead of persisting on every mutation, batch writes:
```javascript
_markDirtyAndPersist() {
  this._dirty = true;
  if (!this._persistTimer) {
    this._persistTimer = setTimeout(() => {
      this._persist();
      this._dirty = false;
      this._persistTimer = null;
    }, 500); // flush every 500ms max
  }
}
```

**Pros:** Dramatically reduces export frequency.
**Cons:** Introduces durability gap (up to 500ms of mutations can be lost on crash). Still uses full-file export. Still has the WAL lie. Doesn't fix the fundamental race.

### Option 4: Switch to native `node:sqlite` (DatabaseSync)
**Risk:** Low-Medium | **Effort:** Medium | **Durability:** Permanent fix

Node v22.5+ includes a built-in SQLite module. The code already imports `DatabaseSync` from `node:sqlite` (used in `checkpointWalIfPresent`). Replace sql.js with this entirely.

**Pros:** No external dependency. Native SQLite. Real WAL.
**Cons:** `node:sqlite` is still experimental in Node 24. API may change. Less battle-tested than better-sqlite3.

### Option 5: Mutex (Option 2) + WAL correction (immediate) → better-sqlite3 migration (planned)
**Risk:** Low | **Effort:** Low now, Medium later | **Durability:** Staged fix

1. **Immediate:** Add async mutex + change PRAGMA to `journal_mode = DELETE` or `OFF` (stop the WAL lie)
2. **Planned:** Migrate to better-sqlite3 within 1-2 weeks

**Pros:** Stops the bleeding immediately, buys time for proper migration.
**Cons:** Two changes instead of one. But lowest-risk path if we want to be cautious.

---

## PREFERRED RECOMMENDATION

**Option 1: Replace sql.js with better-sqlite3.**

Rationale:
1. Eliminates root cause, not just symptoms
2. API is nearly identical — migration is bounded and predictable
3. WAL becomes real — concurrent readers work properly
4. No more 7.3MB full-file serialize/overwrite per mutation
5. Proven in production Node.js servers at scale
6. The current `DbCompat` wrapper was built specifically to bridge sql.js to a better-sqlite3-like API — migrating to better-sqlite3 means REMOVING the compatibility layer, not adding one

**If risk appetite demands staging:** Use Option 5 (mutex now, better-sqlite3 next).

**Pending:** Steel Man review of this recommendation before execution.

---

## EVIDENCE

| Evidence | Source | Finding |
|----------|--------|---------|
| Full db.js code | `C:\North_Star_Projects\ledger\db.js` (256 lines) | Complete persistence model traced |
| No WAL files on disk | `Get-ChildItem *.db-*` returned empty | WAL is nominal only |
| DB integrity OK (cold read) | `PRAGMA integrity_check` via sql.js | Files structurally sound — error is runtime |
| Exact error text | PM2 error logs | `disk I/O error` from decision-replay, context-recall, infranodus, reconciler |
| 5 concurrent services | server.js lines 2239-2288 + service files | All share singleton getDb() |
| Service loop patterns | context-recall.js:534, decision-replay.js:257 | Independent async loops, no serialization |
| Mutation → persist chain | db.js: run→_markDirtyAndPersist→_persist→export+writeFileSync | Every mutation triggers full serialize |
| Reboot cleared errors | Post-reboot PM2 logs | No new disk I/O errors after fresh process start |
| PM2 restart did NOT clear | Pre-reboot diagnostics | Same PIDs, errors persisted |
| ledger-staging.db size | 7,692,288 bytes (7.3MB) | Full serialize per mutation at this size |
| sql.js is WASM-based | package.json: `sql.js ^1.14.0` | Pure JS/WASM, in-memory VFS |
| better-sqlite3 not installed | `require('better-sqlite3')` failed | Not currently available |
| DbCompat mirrors better-sqlite3 API | db.js class design | Migration path is API-compatible |

---

## CONFIDENCE

**ROOT CAUSE IDENTIFIED** ✅

Reproduction achieved via `C:\temp\sqljs-exact-repro.js` (2026-03-18).

**Proven:** `db.export()` invalidates any open prepared statement in sql.js. Subsequent use of the invalidated statement produces a silent error (error message = `undefined`) that surfaces as "disk I/O error" in the application.

**Exact production trigger:** `context-recall.js` line 433 creates a prepared statement (`hasRecovery`) reused across loop iterations. Between iterations, `processOneEvent()` awaits async HTTP calls (InfraNodus, Git, Comms Hub). During those yields, other services' mutation cycles trigger `_persist()` → `db.export()`, invalidating the statement. `decision-replay.js` has the same pattern via `buildDecisionReplayPayload()` which does `await Promise.all([...])` between DB reads and writes.

**Three proven facts:**
1. `db.export()` invalidates open prepared statements (repro: Pattern B in test script)
2. `StatementCompat.get()/all()` are safe — they prepare+free in one synchronous call (repro: Pattern C)
3. Raw `db.prepare()` calls in service files bypass the wrapper and hold statements across async boundaries (code confirmed: context-recall.js:433, decision-replay.js buildDecisionReplayPayload)

**Steel Man's challenge was partially correct:** The DbCompat/StatementCompat wrapper IS safe. The vulnerability is in the service files' direct use of `db.prepare()` that holds statements open across `await` points.

**Simplest fix (narrowest):** Refactor service files to never hold prepared statements across async boundaries — always prepare/use/free in one synchronous block, matching the StatementCompat pattern. This eliminates the root cause without changing the persistence model.

**Comprehensive fix (recommended):** Narrowest fix PLUS atomic persistence (temp+rename) PLUS remove fake WAL PRAGMA. Migration to better-sqlite3 becomes a performance optimization, not a correctness fix.

---

## NEXT STEPS

1. **Steel Man:** Review this packet. Challenge especially:
   - Is better-sqlite3 migration really lower-risk than mutex?
   - Are there hidden dependencies on sql.js behavior (e.g., in-memory-only features)?
   - Does the `transaction()` wrapper have edge cases that better-sqlite3 handles differently?
2. **Daedalus:** Prepare migration spec: exact file changes, test plan, rollback strategy
3. **Thales:** Verify better-sqlite3 installs cleanly on Omni-AlienWare2025 (Windows, Node 24)
4. **Aaron:** Approve preferred path after Steel Man review
5. Then execute.
