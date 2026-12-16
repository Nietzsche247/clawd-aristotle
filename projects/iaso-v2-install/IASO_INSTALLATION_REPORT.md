# IASO v2 Installation Report
**Date:** 2026-07-26  
**Installer:** Aristotle  
**Target machine:** elizabeth2026 (Lenovo Win11, i7-10510U, 16GB)  
**Package:** IASO_v2_Hermes_Implementation_Package

---

## Environment discovered

| Item | Value |
|---|---|
| Runtime | Windows native (not WSL/Docker) |
| Agent framework | Clawdbot 2026.1.24-3 (build 885167d) — gateway on port 18789 |
| Agent home | `C:\Hermes\workspace\` |
| Supervisor | HermesSupervisor (single Node.js watchdog, one scheduled task) |
| Active model | local/hermes3-8b (Hermes-3 Llama 3.1 8B Q4) / fallback: anthropic/claude-opus-4-8 / openai/gpt-5.6 |
| Context mechanism | Clawdbot workspace files (SOUL.md, AGENTS.md, USER.md, MEMORY.md injected as bootstrap) |
| Memory provider | Filesystem JSONL (records/ + logs/) — no vector DB |
| Session database | `C:\Hermes\clawdbot\state\` |
| Config path | `C:\Hermes\clawdbot\clawdbot.json` |
| Control bridge | `C:\Hermes\control-bridge\hermes-control-bridge.js` on port 18790 |
| Reload mechanism | Stop/start HermesSupervisor scheduled task |
| Messaging gateways | None active — Telegram pending (token not yet received) |

---

## Backup created

**Path:** `C:\Hermes\workspace-backup-2026-07-26-2154`  
**Contents:** All workspace files as-of 2026-07-26 21:54 including SOUL.md (unnamed agent), AGENTS.md, USER.md (empty profile), HEARTBEAT.md, memory/2026-07-24.md, MACHINE_BODY.md, MACHINE_INVENTORY.md, STATE.md, TOOLS.md, SKILLS.md.  
**Memory preserved:** memory/2026-07-24.md retained in live workspace unchanged.

---

## Files installed

| Package file | Installed path | Status |
|---|---|---|
| identity/SOUL.md | C:\Hermes\workspace\SOUL.md | ✅ INSTALLED — replaces unnamed agent soul |
| core/AGENTS.md | C:\Hermes\workspace\AGENTS.md | ✅ INSTALLED |
| user/USER.md | C:\Hermes\workspace\USER.md | ✅ INSTALLED — replaces empty profile template |
| memory/MEMORY.md | C:\Hermes\workspace\MEMORY.md | ✅ INSTALLED — new file |
| safety/MEDICAL_SAFETY_AND_PRIVACY.md | C:\Hermes\workspace\safety\ | ✅ INSTALLED |
| workflows/FIRST_RUN_AND_ONBOARDING.md | C:\Hermes\workspace\workflows\ | ✅ INSTALLED |
| workflows/PROACTIVE_CARE_COORDINATION.md | C:\Hermes\workspace\workflows\ | ✅ INSTALLED |
| records/ELIZABETH_MASTER_RECORD.jsonl | C:\Hermes\workspace\records\ | ✅ INSTALLED |
| logs/MEMORY_CHANGELOG.jsonl | C:\Hermes\workspace\logs\ | ✅ INSTALLED (empty, append-only) |
| schemas/record.schema.json | C:\Hermes\workspace\schemas\ | ✅ INSTALLED |
| schemas/changelog.schema.json | C:\Hermes\workspace\schemas\ | ✅ INSTALLED |
| evidence/ (21 files) | C:\Hermes\workspace\evidence\Elizabeth_Knowledge_Export_2026-07-26\ | ✅ INSTALLED — not injected into every prompt |

**Additional modifications:**
- `HEARTBEAT.md` updated to reference MEMORY.md and MEDICAL_SAFETY_AND_PRIVACY.md
- `TOOLS.md` updated with canonical data file paths
- `hermes-control-bridge.js` updated to dynamically load SOUL.md as system prompt

---

## Restart performed

HermesSupervisor stopped, all child processes killed, restarted at 2026-07-26 21:58 MST. Post-restart verification:
- Port 11434 (brain): ✅ listening
- Port 18788 (local chat): ✅ listening  
- Port 18789 (gateway): ✅ listening, HTTP 200
- Port 18790 (bridge): ✅ listening, activeBrain=anthropic/claude-opus-4-8

---

## Unresolved technical limitations

1. **Memory update mechanism is manual** — the agent can instruct Elizabeth to update USER.md or records but cannot write files itself through the current bridge. A `/action/write-record` bridge action would be needed for autonomous record updates. **BLOCKED by bridge design.**

2. **Changelog append-only is not enforced** — the filesystem doesn't prevent overwrite of MEMORY_CHANGELOG.jsonl. Operational convention only.

3. **Evidence not semantically indexed** — 21 evidence files are present but only available if IASO explicitly reads a specific file. No vector search. Retrieval requires knowing which file to look at.

4. **Telegram not yet active** — messaging channel pending bot token from Aaron. IASO is accessible via browser at http://127.0.0.1:18789/ and via control bridge.

5. **SOUL.md injected via bridge patch only** — the Clawdbot gateway loads workspace files natively; the control bridge required a code patch to load SOUL.md. Both paths now inject IASO identity correctly.

6. **Confirmation workflow is conversational only** — no formal confirmation prompt system; IASO must ask in-conversation before promoting uncertain data to confirmed.

---

## Launch command for Aaron

**Browser (local, immediate):**
Open: `http://127.0.0.1:18789/` (on Elizabeth's laptop — auto-starts via HermesSupervisor)

**After Telegram is configured:**
Elizabeth messages the bot — IASO responds via Telegram.

**To restart IASO:**
Run on elizabeth2026 as admin: `schtasks /Run /TN HermesSupervisor`
