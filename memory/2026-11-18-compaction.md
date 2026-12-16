# 2026-11-18 Pre-Compaction Context Dump

## ACTIVE TASKS

### PatentRef Deploy (TONIGHT)
- AD deploy first real attempt: **Monday 08:05 UTC (1:05 AM Phoenix)**
- Chain is running, step 1 fails all weekend = expected
- After AD passes: Claude checks claim-text at ~01:50 AM Phoenix
- 28 firm emails go at 07:30 AM if AD + recheck pass
- IPWatchdog press release: Mon 09:00 AM INDEPENDENT (goes regardless)
- **AlienWare must stay awake** — sleep off, WU disabled through Monday 12:00 PM
- After Monday 12:00: re-enable WU with active hours, keep sleep off
- Need to re-enable deploy watch cron before 01:00 AM tonight
- Cron ID for deploy watch: ae9f7021-67d5-4682-9b27-9d92d309788c (currently disabled)
- Pause chain ONLY if step 4+ fails twice in a row
- NEVER attempt step 8 rollback

### Jason's Agent — Permit Desk Operator
- **FULLY OPERATIONAL**: Email (Gmail SMTP), browser, PDF filling, portal reads, 9 skills
- Sent first test email with 4 filled permit PDFs (Nov 14 3:04 PM)
- Credentials in C:\Users\jason\.hermes\.env: desk keys, portal logins, email, AZ811
- Portal sweep code installed at C:\OmniPermitDesk\permit_sweep BUT key-sweep NOT in Credential Manager (needs Aaron at console)
- Cron schedule NOT set up yet (MORNING BRIEF, CHANGE WATCH, etc.)
- Practice mode until 11/20
- Jason hasn't met his agent yet
- 2FA temporarily off for jason.anderson@omnipoolbuilders.com — re-enable when Jason gets phone Thu/Fri
- Skill v3.2.1 with AHJ reclassification deployed

### Apollo — Intermittent
- Currently UP (Nov 18, gateway running since Nov 12)
- Keeps going offline — root causes: office internet outages + Modern Standby
- BIOS checklist sent to Michael (AC Power Recovery, Deep Sleep off)
- Office Comcast IP: 69.136.112.97
- Smart plug recommended for remote power cycle

### Plato (Nietzsche2025)
- Family-backup git push FIXED (expired PAT replaced Nov 13)
- Awake Guard installed, WU disabled
- Working great per Aaron

## FLEET STATUS (Nov 18)
| Agent | Machine | Tailscale | SSH Key | Gateway Port | Status |
|-------|---------|-----------|---------|-------------|--------|
| Aristotle | AlienWare | N/A | N/A | 18792 | ✅ Primary |
| Jason | Jason_Omni | 100.103.99.75 | jason_omni_key | 18800 | ✅ 4 days up |
| Apollo | OMNI247 | 100.90.99.87 | omni247_key | 18800 | ✅ 6 days up |
| Empiricus | Nietzsche-i9 | 100.65.240.87 | empiricus_access_key | 18789 | ✅ Hardened |
| Plato | Nietzsche2025 | 100.73.106.82 | plato_recovery_key | 18789 | ✅ Fixed |

## KEY DECISIONS MADE (Nov 3-18)
- Binding Doctrine created (Nov 12) — skill `agent-binding-doctrine`
- All agents must have SOUL.md, USER.md, MEMORY.md from birth
- Heartbeat: 1h, quiet 9PM-5AM for all remote agents
- Power hardening: sleep off + Awake Guard + WU disabled + NoAutoUpdate policy
- D drive template updated with 18 files for future agent births
- 9 Omni skills deployed to both Aristotle and Jason
- Clawdbot config: NEVER add keys without checking schema first (3 crashes from invalid config)

## PERMIT DESK KEYS (all created 11/13)
- key-agent: opd_O0K6lfN32w9VL-F1TTkhVZBF73ESnKcEbeLpErqzCBo
- key-sweep: opd_6JrlGbOibnUCGdgYMYSduDJGyRCGDZQQx3-k8mHON3M
- key-docusign: opd_H0YYbGxoIf_1QRVmBcAqUESEn2646j4PPic99t4khws
- key-mail-scan: opd_dci1JtHaWWtjGKdRZDTVrrEGos00cZ1XqKI2W28rw1g

## PENDING ITEMS
- Re-enable deploy watch cron tonight before 1 AM
- After Monday 12 PM: re-enable WU on AlienWare (Manual, active hours)
- Jason's agent cron schedule still needs setup
- Portal sweep Credential Manager entries need Aaron at Jason's console
- Apollo BIOS settings need Michael
- 2FA + App Password for Jason's email when phone arrives Thu/Fri
- Plato family-backup sync should be working now (verify)
- rclone Google Drive setup on Nietzsche2025 (started, needs browser auth)
