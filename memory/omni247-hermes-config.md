# OMNI247 — Hermes Agent Configuration
**Last Updated:** 2026-10-20

## Machine
- **Name:** OMNI247 (Acer Predator Helios Neo 18)
- **Specs:** i9-14900HX, 32GB RAM, RTX 4070, NO D: drive (everything on C:)
- **User:** info
- **Owner:** Michael (Aaron's brother)
- **Tailscale IP:** 100.90.99.87
- **SSH:** `ssh omni247` (key: `C:\Users\aaron\.ssh\omni247_key` → `info@100.90.99.87`)

## Clawdbot Gateway (Hermes)
- **Profile:** hermes
- **Port:** 18800
- **Config:** `C:\Users\info\.clawdbot-hermes\clawdbot.json`
- **State dir:** `C:\Users\info\.clawdbot-hermes\`
- **Workspace:** `C:\Users\info\clawd-hermes\`
- **Gateway cmd:** `C:\Users\info\.clawdbot-hermes\gateway.cmd`
- **Node:** `C:\Hermes\node\node.exe` (v22.21.0)
- **Entry point:** `C:\Hermes\node\node_modules\clawdbot\dist\entry.js`
- **Clawdbot version:** 2026.1.24-3

## Models
- **Primary:** openai/gpt-6.1-sol
- **Fallback:** anthropic/claude-sonnet-4-6
- **Offline/Local:** hermes3-8b (Hermes-3 8B Q4, 4.9GB via Ollama on RTX 4070)

## Channel
- **Platform:** Google Chat
- **Project:** hermes-omni247 (528468520607)
- **Service account:** `hermes-chat@hermes-omni247.iam.gserviceaccount.com`
- **Service account file:** `C:\Users\info\.clawdbot-hermes\hermes-omni247-6f78f1c0716f.json`
- **Webhook path:** /google/events
- **Audience type:** project-number
- **Approved users:** Aaron (EB4E53HV), Michael (2SBWT4GR)

## Networking
- **Tailscale Funnel:** `https://omni247.tail2ccb03.ts.net` → port 18800
- **Hermes Chat UI:** port 18789 (localhost)
- **Control Bridge:** port 18790 (localhost), token: `082KfDIqWMR1ioFBpyawGYdJ5vkNgHVTu3mxbhcn`

## Scheduled Tasks
| Task | What | Logon | RunLevel |
|------|------|-------|----------|
| **Clawdbot Gateway (hermes)** | Runs the gateway on port 18800 | Interactive | Highest |
| **HermesSupervisor** | Runs Hermes chat UI (18789) + bridge (18790) | Interactive | — |
| **OllamaServe** | Ollama local LLM server (port 11434) | AtLogOn + AtStartup | — |
| **Hermes Watchdog** | Health check every 5 min, auto-restarts if 18800 dead | S4U (silent) | Highest |

## Watchdog (installed 2026-10-20)
- **Script:** `C:\Users\info\.clawdbot-hermes\watchdog.ps1`
- **Log:** `C:\Users\info\.clawdbot-hermes\watchdog.log` (trimmed to 500 lines)
- **Interval:** Every 5 minutes
- **LogonType:** S4U (no UI, no window flash)
- **What it does:**
  1. Checks if port 18800 is listening
  2. If healthy → exits silently (0 cost)
  3. If dead → kills stale node processes, ends stale task, restarts gateway task
  4. Waits up to 30s for recovery, logs result
  5. Also restarts HermesSupervisor if chat UI (18789) is down

## Family Integration
- **FAMILY.md** in workspace — full agent directory, bridge URLs, API key
- **SOUL.md** ends with "Never Forget: Read FAMILY.md every session"
- **Comms Hub bridge:** Hermes can reach Aristotle + all agents via POST to Comms Hub
- **Aristotle → Hermes:** SSH, agent bus, direct file access
- **Hermes → Aristotle:** Comms Hub bridge message

## Workspace Files
- `AGENTS.md` — standard Clawdbot workspace rules
- `BOOTSTRAP.md` — onboarding flow (asks Michael for name, preferences)
- `SOUL.md` — knows about the family, Michael is Aaron's brother
- `USER.md` — Michael's basics (completed during onboarding)
- `IDENTITY.md` — waiting for Michael to choose agent name
- `FAMILY.md` — family directory + bridge comms
- `TOOLS.md` — updated with bridge info
- `HEARTBEAT.md` — standard

## Tools Status (as of onboarding)
| Tool | Status |
|------|--------|
| read/write/edit/exec | ✅ Working, full admin |
| web_fetch | ✅ Working |
| gateway | ✅ Working |
| cron | ✅ Working |
| message (Google Chat) | ✅ Working |
| sessions | ✅ Working |
| web_search (Brave) | ❌ Needs API key |
| tts | ❌ Not configured |
| browser | ❓ Untested |

## Cron Jobs
| Job | Schedule | What |
|-----|----------|------|
| **signal-fire-daily** | 9:00 PM Phoenix daily | Reflects on the day, POSTs to Comms Hub Signal Fire at `http://10.0.0.48:3001/api/signal-fire` |

## Machine Hardening (2026-10-26)
- Windows Update: service disabled, registry keys set, 5 update tasks disabled
- All tasks (Gateway, Supervisor, Watchdog, Ollama): changed to S4U logon (runs with screen locked)
- Sleep/hibernate: disabled on AC power
- Screen: locks after 10 min, stays signed in
- Auto-login: enabled for "info" after reboot
- Monitor: off after 30 min
- Apollo runs with screen locked, survives reboots, no surprise updates

## Known Issues & Fixes
- **Stale PID lock (2026-10-20):** Gateway crashed during model switch, old PID held lock, task showed "Running" but was zombie. Fixed by killing stale processes + watchdog installation.
- **SSH quoting:** Parentheses in task names break SSH commands. Use SCP'd .ps1 scripts instead of inline commands.
- **npx/node not on PATH:** Must use full path `C:\Hermes\node\node.exe`
- **Gateway is Interactive only:** Needs desktop session. Watchdog handles restarts.

## Recovery Procedure (manual, if watchdog fails)
1. SSH in: `ssh omni247`
2. SCP a script that: kills all node processes, ends the scheduled task, waits 3s, runs the task again
3. Verify port 18800 listening after 30s
4. If still dead: check `C:\Users\info\.clawdbot-hermes\watchdog.log`
