# IASO v2 Backup Manifest
**Date:** 2026-07-26  
**Backup location:** `C:\Hermes\workspace-backup-2026-07-26-2154`

## Files preserved in backup

| File | Size | Last modified before backup |
|---|---|---|
| SOUL.md | 2,468 bytes | 2026-07-24 19:39 (unnamed agent soul) |
| AGENTS.md | 962 bytes | 2026-07-24 19:39 |
| USER.md | 777 bytes | 2026-07-24 19:39 (empty profile template) |
| HEARTBEAT.md | 745 bytes | 2026-07-24 19:39 |
| MACHINE_BODY.md | 2,341 bytes | 2026-07-23 23:56 |
| MACHINE_DIAG_RAW.md | 1,167 bytes | 2026-07-23 23:55 |
| MACHINE_INVENTORY.md | 10,637 bytes | 2026-07-23 23:58 |
| SKILLS.md | 2,281 bytes | 2026-07-24 00:33 |
| STATE.md | 1,751 bytes | 2026-07-23 23:56 |
| TOOLS.md | 94 bytes | 2026-07-23 19:14 |
| memory/2026-07-24.md | 4,116 bytes | 2026-07-24 00:51 |

## Memory preserved in live workspace

`C:\Hermes\workspace\memory\2026-07-24.md` was NOT overwritten. It remains at original location alongside IASO files.

## Restoration procedure

To restore the pre-IASO state:
```powershell
Stop-ScheduledTask HermesSupervisor
Remove-Item C:\Hermes\workspace -Recurse -Force
Copy-Item C:\Hermes\workspace-backup-2026-07-26-2154 C:\Hermes\workspace -Recurse
Start-ScheduledTask HermesSupervisor
```

## Package checksums (for reference)

- Primary ZIP (z1): `B6F46819F602219FA4008B2FA195158666748A92E6065A8ECD8FBFCDC63AFD34`
- Second ZIP (z2, identical): `B6F46819F602219FA4008B2FA195158666748A92E6065A8ECD8FBFCDC63AFD34`
- Hash file (z3): confirmed matching
