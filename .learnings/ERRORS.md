## [ERR-20260302-001] pm2-rpc-pipe-eperm

**Logged**: 2026-03-02T15:45:00Z
**Priority**: high
**Status**: pending
**Area**: infra

### Summary
`pm2 list/resurrect/save` frequently fails with `connect EPERM //./pipe/rpc.sock` and exec sessions get SIGKILL; PM2 daemons accumulate and scheduled task keeps respawning them.

### Error
```
Error: connect EPERM //./pipe/rpc.sock
  errno: -4048
  code: 'EPERM'
  syscall: 'connect'
  address: '//./pipe/rpc.sock'
Node.js v24.13.1
```

### Context
- Running on Windows host Omni-AlienWare2025.
- `pm2 list` from non-elevated exec repeatedly fails and gets SIGKILL.
- Found 20+ stale `pm2\lib\Daemon.js` node processes.
- Scheduled task exists: `PM2-Resurrect` running `cmd /c pm2 resurrect`.
- Starting PM2 under **elevated** context succeeded; comms-hub + ledger restored online.
- Changing `PM2_HOME` does **not** change the named pipe (still uses `//./pipe/rpc.sock`).

### Suggested Fix
- Disable/modify `PM2-Resurrect` scheduled task (requires admin) to prevent daemon respawn loops.
- Ensure PM2 daemon runs under consistent privilege level (either always elevated/service, or fix pipe ACLs).
- Consider reboot to clear orphaned/stuck named pipe handle.
- Add a documented recovery SOP for this failure mode.

### Metadata
- Reproducible: yes
- Tags: pm2, windows, named-pipe, eperm, rpc.sock

---

## [ERR-20260303-001] migration-ordering-create-index-before-column

**Logged**: 2026-03-03T18:10:00Z
**Priority**: high
**Status**: resolved
**Area**: infra

### Summary
`CREATE INDEX IF NOT EXISTS` on new columns placed inside `CREATE TABLE IF NOT EXISTS` block — indexes execute even when table exists, referencing columns not yet added.

### Error
```
[boot] Failed to initialize database: no such column: project_id
[boot] Failed to initialize database: no such column: gate_id
```
97 PM2 restarts before fix.

### Fix
Move `CREATE INDEX` for new columns to AFTER `ensureColumn()` runs. Also: use nullable DEFAULT for ALTER TABLE ADD COLUMN (SQLite compat with sql.js layer).

### Resolution
- **Resolved**: 2026-03-03
- **Commit**: `e4d9ebb`

---

## [ERR-20260903-001] ledger-event-type-defect

**Logged**: 2026-09-03T17:11:00Z
**Priority**: medium
**Status**: resolved
**Area**: governance

### Summary
Ledger rejected event_type `defect`; v1.1 schema requires an allowed type such as `status_update` with defect semantics in event_subtype.

### Error
`400 Invalid event_type: "defect"`

### Context
R4 preflight governance attempted to record BASELINE-AUTHORITY-001.

### Suggested Fix
Use `event_type: status_update`, `event_subtype: defect_baseline_authority_001`, and preserve `defect_id`/classification fields.

### Metadata
- Reproducible: yes
- Related Files: C:\temp\govern-r3-disposition-r4-preflight.js

---

## [ERR-20261210-001] session-health-check-encoding

**Logged**: 2026-12-10T19:40:00-07:00
**Priority**: critical
**Status**: resolved
**Area**: infra

### Summary
The mandated heartbeat session-health check could not parse under Windows PowerShell 5.1 because Unicode punctuation was corrupted during file encoding conversion.

### Error
`ParserError near the C drive critical-warning string; session-health-check.ps1 did not execute.`

### Context
The script was created with Unicode em dashes and later loaded through Windows PowerShell 5.1. This disabled the external detection layer for orphaned tool-call session corruption.

### Suggested Fix
Keep boot, watchdog, and recovery PowerShell scripts ASCII-only. Use Win32_LogicalDisk instead of Get-PSDrive for disk truth. Test with Windows PowerShell 5.1 and assert exit code 0 before committing.

### Metadata
- Reproducible: yes
- Related Files: scripts/session-health-check.ps1, HEARTBEAT.md
- Tags: powershell-5.1, encoding, watchdog, session-health

---
