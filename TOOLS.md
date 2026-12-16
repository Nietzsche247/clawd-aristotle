# TOOLS.md - Local Notes

### Poisoned Session Fix (fleet-wide tool)
- **Script:** `C:\Users\aaron\clawd-aristotle\scripts\fix-poisoned-session.ps1`
- **What:** Fixes any Clawdbot agent with an orphaned tool call in its session transcript (400 loop)
- **Symptom:** Agent replies with identical `400 No tool call found for function call output with call_id toolu_...` on every message
- **Usage (Aristotle):**
  ```powershell
  powershell -File scripts\fix-poisoned-session.ps1 -SessionDir C:\Users\aaron\.clawdbot-aristotle\agents\main\sessions -ToolCallId <the_toolu_id> -GatewayTaskName "Clawdbot Gateway (aristotle)"
  ```
- **Usage (Argos via SSH):**
  ```powershell
  # Copy script to Jason_Omni, then:
  powershell -File fix-poisoned-session.ps1 -SessionDir C:\Users\jason\.clawdbot-jason-agent\agents\main\sessions -ToolCallId <the_toolu_id> -GatewayTaskName "Clawdbot Gateway (jason-agent)"
  ```
- **Fleet history:**
  - 2026-12-08: Aristotle, `toolu_01AZjtkkey1yoyPVoRhSshAB`, 13h outage (pre-tool)
  - 2026-12-14: Argos, `toolu_01SqFmBUJ9ZTKQRwZSdFaeaS`, 2min fix (used tool)
- **Detection:** `session-health-check.ps1` in heartbeat catches the pattern. Deployed on Aristotle, needs deployment to Argos.
- **Root cause:** Clawdbot session persistence does not validate tool_use/tool_result pairing on load

---

### ðŸ"´ Red-Team Skills (32 tools â€" offline to save context budget)
- **Location:** `C:\Users\aaron\.clawdbot-aristotle\skills-offline\red-team\`
- **Status:** NOT auto-injected (moved 2026-09-01 to reduce system prompt ~35K chars)
- **Still fully usable:** Load any skill on-demand with `read C:\Users\aaron\.clawdbot-aristotle\skills-offline\red-team\<skill-name>\SKILL.md`
- **Includes:** nmap, mimikatz, bloodhound, sliver-c2, metasploit, hashcat, hydra, impacket, rubeus, responder, bettercap, wireshark, volatility, yara, atomic-red-team, and 17 more

---

### ðŸ"§ MacGyver Skill (reuse-before-rebuild strategist)
- **Location:** `C:\Users\aaron\.clawdbot-aristotle\skills\macgyver\`
- **Built by:** Plato (2026-08-07), onboarded to Aristotle same day
- **Also on:** Plato (`C:\Users\Aaron\clawd\skills\macgyver\`), Scout (`~/.openclaw-scout/workspace/skills/macgyver/`)
- **Status:** Internal fleet only (not published to ClawdHub â€" kept private per Aaron 2026-08-08)

**Invoke with:** "macgyver", "think smarter", "there must be a tool", "why does this keep happening", "second attempt", "find the real cause", "widen the search", "what am I missing"

**What it does:**
- Fast-exits trivial work immediately (< 15 min tasks)
- Frames WIN / ACCEPTANCE TEST / BASELINE / BOTTLENECK before any building
- Searches internal skills/tools/prior solutions first, external second
- Scores adopt/adapt/compose/build decisions with `scripts/compose_score.py`
- After 2 failed approaches: triggers cross-layer reset (app â†' runtime â†' OS â†' driver â†' hardware/power â†' network â†' auth)
- Embedded symptomâ†'layer table for instant pattern matching

**Companion files:**
- `references/cross-layer-diagnosis.md` â€" Chrome GPU crash case study, layer patterns
- `scripts/compose_score.py` â€" deterministic reuse scorer (run: `python compose_score.py plan.json` or `--demo`)

**Steel Man review (2026-08-07):** SHIP WITH CHANGES. 4 blockers identified (skill-index.json maintenance protocol, trigger scope narrowing, stale index fallback, re-score delivered state). Plato addressed fixes 2026-08-08.

Skills define *how* tools work. This file is for *your* specifics â€" the stuff that's unique to your setup.

## What Goes Here

Things like:
- Camera names and locations
- SSH hosts and aliases
- Preferred voices for TTS
- Speaker/room names
- Device nicknames
- Anything environment-specific

## Examples

```markdown
### Cameras
- living-room â†' Main area, 180Â° wide angle
- front-door â†' Entrance, motion-triggered

### SSH
- home-server â†' 192.168.1.100, user: admin

### TTS
- Preferred voice: "Nova" (warm, slightly British)
- Default speaker: Kitchen HomePod
```

## Why Separate?

Skills are shared. Your setup is yours. Keeping them apart means you can update skills without losing your notes, and share skills without leaking your infrastructure.

---

### ðŸ"' Keys / Credentials â€" KEYRING.md

**ALL keys, tokens, and API credentials are in the canonical key store: KEYRING.md**

- **Local (this machine):** `C:\Users\aaron\clawd-shared\KEYRING.md`
- **Remote / universal:** `https://hub.stigmergy.space/files/KEYRING.md`
  - Auth: `Authorization: Bearer 9HNly1xEwOMkGozLDjt3XqpUKahSCmsJFQr0v7ifc2Re8bIY`

**Bootstrap key (hardcoded â€" unlocks the key store):**
`9HNly1xEwOMkGozLDjt3XqpUKahSCmsJFQr0v7ifc2Re8bIY`

This is FILE_SERVER_API_KEY = ENV_API_KEY. This one key gets you everything else.

**If you get a 401/403 anywhere:** Read KEYRING.md first. Do not ask Aaron.

---

### Elevated / Admin Access (FINAL â€" 2026-03-26)
**Canonical wrapper:** `C:\ProgramData\clawdbot\bin\sudo.ps1`
- Dynamically finds gsudo.exe regardless of PATH state or version directory
- Works in non-interactive Clawdbot exec context â€" no human needed
- gsudo v2.6.1+, CacheMode=Auto, CacheDuration=Infinite, UAC ConsentPromptBehaviorAdmin=0

**Usage (the ONE TRUE WAY):**
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\ProgramData\clawdbot\bin\sudo.ps1" <command> <args>
```

**Examples:**
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\ProgramData\clawdbot\bin\sudo.ps1" pm2 list
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\ProgramData\clawdbot\bin\sudo.ps1" pm2 restart comms-hub
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\ProgramData\clawdbot\bin\sudo.ps1" net stop "ServiceName"
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\ProgramData\clawdbot\bin\sudo.ps1" reg add "HKLM\..." /v X /t REG_DWORD /d 1 /f
```

**DO NOT:**
- Rely on `gsudo` being on PATH (it's not, and won't stick)
- Use `Import-Module gsudoModule` (broken in non-interactive context)
- Run pm2 without elevation (EPERM on named pipe)
- Use Clawdbot's built-in `elevated` exec flag alone (unreliable on this host)

**Verification:** `powershell -NoProfile -ExecutionPolicy Bypass -File "C:\ProgramData\clawdbot\bin\sudo.ps1" net session`
- âœ… Verified working 2026-03-26: whoami, pm2 list, pm2 restart comms-hub all pass

### Fleet SSH Access (Complete as of 2026-05-20)
| From â†' To | Key | Target | Status |
|-----------|-----|--------|--------|
| Aristotle â†' Plato | `plato_recovery_key` | `Aaron@10.0.0.50` | âœ… |
| Aristotle â†' Empiricus | `empiricus_access_key` | `aaron@100.65.240.87` | âœ… |
| Plato â†' Aristotle | `plato_to_alienware_key` | pre-existing | âœ… |
| Plato â†' Empiricus | `empiricus_access_key` | `aaron@100.65.240.87` | âœ… |

### PowerShell Quirks
- **PS 5.1 Generic.List parser bug:** `New-Object System.Collections.Generic.List[string]` parses fine in PS 7+ but in PS 5.1 the unquoted `[string]` is misread as a type literal, breaks brace-matching downstream with misleading "Missing closing '}'" errors. Fix: use `[System.Collections.Generic.List[string]]::new()` or quote the typename `New-Object 'System.Collections.Generic.List[string]'`, or just `@()`. Caught 2026-05-20 in empiricus-ssh-setup.ps1.
- **nietzsche-i9 BOM quirk:** `Set-Content` on that machine writes BOM by default. Use `-Encoding utf8NoBOM` or `[IO.File]::WriteAllText()`. Fleet docs that get mirrored will drift if one machine adds BOM.

Add whatever helps you do your job. This is your cheat sheet.

### âš ï¸ CRITICAL: HTTP Requests from exec tool (Windows PowerShell)
- PowerShell aliases `curl` to `Invoke-WebRequest` which FAILS in non-interactive mode
- **ALWAYS use `curl.exe`** (the actual binary) instead of `curl`
- **ALWAYS use `cmd /c`** wrapper for complex commands with special characters
- This is NOT a sandbox restriction â€" it's a PowerShell alias issue

**Working patterns:**
```
# Simple GET
curl.exe http://localhost:3001/api/status

# POST with JSON (use cmd /c to avoid PowerShell escaping hell)
cmd /c curl.exe -X POST http://localhost:3001/api/bridge/message -H "Content-Type: application/json" -d "{\"to\":\"thales\",\"from\":\"aristotle\",\"body\":\"hello\"}"

# Alternative: write JSON to temp file, then send
# Step 1: write tool to create C:\temp\msg.json
# Step 2: curl.exe -X POST http://localhost:3001/api/bridge/message -H "Content-Type: application/json" -d @C:\temp\msg.json
```

**NEVER use:**
- `curl` (without .exe) â€" hits PowerShell alias, always fails
- `Invoke-WebRequest` â€" fails in non-interactive exec sessions
- `wget` â€" also aliased in PowerShell

### Jason's Agent (Jason_Omni â€" Aaron's Home Office)
- **Machine:** Jason_Omni (Acer Predator)
- **User:** jason
- **Tailscale:** 100.103.99.75
- **SSH:** `ssh -i C:\Users\aaron\.ssh\jason_omni_key jason@100.103.99.75`
- **Gateway port:** 18800 (localhost only)
- **Channel:** Google Chat
- **Primary model:** openai/gpt-6.1-sol, fallback anthropic/claude-sonnet-4-6
- **Config:** `C:\Users\jason\.clawdbot-jason-agent\clawdbot.json`
- **Scheduled task:** "Clawdbot Gateway (jason-agent)" â€" fixed 2026-11-06 (was pointing to C:\Users\aaron\, corrected to C:\Users\jason\)
- **Watchdog:** "jason-agent Watchdog" task
- **Known issue (2026-11-06):** Original task had wrong user paths (aaron instead of jason) after user migration. Gateway ran from Oct 30 manual start, crashed, couldn't auto-restart. Fixed by recreating scheduled task with correct paths.
- **Updated:** 2026-11-06

### OMNI247 (Michael's Machine â€" Apollo/Hermes Agent)
- **Machine:** OMNI247 (Acer Predator Helios Neo 18, i9-14900HX, 32GB, RTX 4070)
- **User:** info
- **Tailscale:** 100.90.99.87
- **SSH:** `ssh omni247` (key: `C:\Users\aaron\.ssh\omni247_key`)
- **Hermes Root:** `C:\Hermes\`
- **Node:** `C:\Hermes\node\node.exe` (v22.21.0)
- **Ollama:** v0.24.0, port 11434 localhost
- **Chat UI:** port 18789 localhost
- **Control Bridge:** port 18790 localhost, token: `082KfDIqWMR1ioFBpyawGYdJ5vkNgHVTu3mxbhcn`
- **Agent Bus:** `C:\Users\info\.omni_bus\` (inbox/outbox/shared/locks/tasks)
- **Model:** hermes3-8b (Hermes-3 8B Q4, 4.9GB, RTX 4070)
- **Autostart:** HermesSupervisor + OllamaServe + Clawdbot Gateway (hermes) scheduled tasks
- **Watchdog:** "Hermes Watchdog" task, every 5 min, S4U (silent), checks port 18800, auto-restarts if dead
- **Watchdog script:** `C:\Users\info\.clawdbot-hermes\watchdog.ps1`
- **Watchdog log:** `C:\Users\info\.clawdbot-hermes\watchdog.log`
- **Google Chat:** hermes-omni247 project (528468520607), both Aaron + Michael approved
- **Primary model:** openai/gpt-6.1-sol, fallback anthropic/claude-sonnet-4-6
- **Full config reference:** `memory/omni247-hermes-config.md`
- **Last seen on Tailscale:** Nov 1, 10:00 AM MST (offline 5+ days as of Nov 6)
- **Public IP:** 69.136.112.97 (Omni office)
- **LAN IP (last known):** 10.1.10.238
- **Public IP:** 69.136.112.97 (Comcast, Omni office)
- **ISP:** Comcast/Xfinity (traceroute: 68.86.x â†' 69.139.x â†' 69.136.112.97)
- **Tailscale ID:** nFWTFnid3M11CNTRL
- **Tailscale domain:** omni247.tail2ccb03.ts.net
- **OS:** Windows 11 25H2 (10.0.26200.9711)
- **Tailscale version:** 1.104.1 (tsAutoUpdate: true)
- **Created on Tailscale:** Oct 13, 2026
- **Last seen on Tailscale:** Nov 1, 10:00 AM MST
- **Key expiry:** 5 months from creation
- **Status:** OFFLINE â€" machine not connected since Nov 1. Office network confirmed alive (public IP responds to ping). Zero TCP ports exposed. Needs physical check at Omni office.
- **Recon (2026-11-06):** Office router alive, 53 TCP ports scanned on public IP â€" all closed. No remote wake capability. No other devices on office LAN accessible via Tailscale.
- **Updated:** 2026-11-06

### Empiricus (Remote Agent â€" OpenClaw on nietzsche-i9)
- **Machine:** Nietzsche-i9
- **LAN:** 10.0.0.48
- **Tailscale:** 100.65.240.87
- **Gateway port:** 18789 (OpenClaw)
- **Gateway token:** `911a052c34fb55b170cd7d2ef3dd66ab8d9f11f5c88e088d`
- **Channel:** Slack
- **SSH key:** `C:\Users\aaron\.ssh\empiricus_access_key` â†' `aaron@100.65.240.87`
- **SSH test:** `ssh -i C:\Users\aaron\.ssh\empiricus_access_key -o BatchMode=yes aaron@100.65.240.87 "hostname"` â†' `Nietzsche-i9`
- **Restart sequence (documented 2026-05-20):** Stop-ScheduledTask â†' Stop-Process â†' port-free verify â†' Start-ScheduledTask â†' confirm slack socket connected
- **Known failure mode:** Slack pong-timeout â†' no auto-reconnect â†' exit code 267009. Gateway stays HTTP 200 but Slack channel is dead.
- **Updated:** 2026-05-20

### Plato (Remote Agent â€" Clawdbot)
- **Machine:** NIETZSCHE2025
- **LAN:** 10.0.0.50 / **Tailscale:** 100.73.106.82
- **Gateway port:** 18789
- **Endpoint:** http://10.0.0.50:18789 or http://100.73.106.82:18789
- **Token:** ad8703220cdfa6fcf6a9589dec3100c90be32537bc47cb28
- **Channel:** Google Chat
- **SSH key:** `C:\Users\aaron\.ssh\plato_recovery_key` â†' `Aaron@10.0.0.50`
- **Ngrok:** No auto-start task. Must launch manually after reboot: `Start-Process ngrok -ArgumentList 'http','18789'`
- **Known issues:** Gateway task was found Disabled after reboot (2026-05-19). Ngrok not auto-starting. No F2-style wrapper.
- **Role:** OmniPools Calculator project lead. Runs on Clawdbot.
- **Updated:** 2026-05-20

### Comms Hub (Agent Bridge)
- URL: http://localhost:3001
- Message endpoint: POST http://localhost:3001/api/bridge/message
- Status: Managed by pm2 on Omni-AlienWare2025

### âœ… DEFINITIVE Pattern: Sending Messages to Comms Hub
curl.exe with JSON is UNRELIABLE due to PowerShell/exec parser issues.
**USE NODE.JS INSTEAD.** This is the ONLY reliable method:

**Step 1:** Use the `write` tool to create a temp JS file:
```javascript
// File: C:\temp\send-msg.js
const http = require('http');
const data = JSON.stringify({
  to: 'thales', // For Bridge API
  from: 'aristotle', // For Bridge API
  agent: 'aristotle', // For Signal Fire API
  entry: 'Your message here', // For Signal Fire API
  body: 'Your message here' // For Bridge API
});
// ... rest of the request code
```

**Step 2:** Use `exec` to run it:
```
node C:\temp\send-msg.js
```

This bypasses ALL shell escaping. No curl, no PowerShell, no quoting.
**DO NOT attempt curl.exe with JSON bodies. It will always fail in exec.**

**NOTE ON API PAYLOADS (2026-02-25):** The `comms-hub` APIs are inconsistent.
- `/api/bridge/message` requires: `{ to: string, from: string, body: string }`
- `/api/signal-fire` requires: `{ agent: string, entry: string }`
Failure to use the exact payload for the target endpoint will result in a `400 Bad Request`. Always verify the required fields before sending.

**For simple GET requests**, curl.exe still works fine:
```
curl.exe http://localhost:3001/api/status
```

### BLM Field Check â€" Mining Claim Lookup
**Purpose:** Quick field check for mining claim status at any lat/long. Aaron uses this in the field to verify land is open before walking to monuments.

**API Endpoints:**
- **Brief check:** `GET /api/field-check?lat={LAT}&lng={LNG}&format=brief`
  - Returns: `{ status, recommendation, kmz_url, google_maps_url }`
  - Status words: `STOP` (not open) | `WARNING` (active claims in section) | `CLEAR` (no claims, open)
- **KMZ download:** `GET /api/field-check/kmz?lat={LAT}&lng={LNG}&name={CLAIM+NAME}`
  - Returns: KMZ file (~1.3KB) for Google Earth
- **Full check:** `GET /api/field-check?lat={LAT}&lng={LNG}` (no format param)
  - Returns: Full response with all BLM data

**Base URL:** `http://10.0.0.50:5000` (Plato's OpenClaw machine, Tailscale IP)

**Workflow when Aaron sends lat/long:**
1. Aaron sends coordinates (e.g., "Quick check 34.033, -111.075")
2. I call `GET /api/field-check?lat=34.033&lng=-111.075&format=brief`
3. Read the status:
   - **STOP** â†' Tell Aaron: land is not open, do not proceed
   - **WARNING** â†' Tell Aaron: active claims in section, details in recommendation
   - **CLEAR** â†' Tell Aaron it's clear, ask for claim name
4. If CLEAR and Aaron wants KMZ:
   - Aaron provides claim name (e.g., "BAKER TUNGSTEN")
   - I call `GET /api/field-check/kmz?lat=34.033&lng=-111.075&name=BAKER+TUNGSTEN`
   - Send the KMZ file to Aaron
   - Also provide Google Maps satellite link for quick visual

**Key rule:** Always check status FIRST. Only generate KMZ after confirming CLEAR or if Aaron explicitly requests it on a WARNING.

---

### MemPalace (v3.3.2, upgraded 2026-04-21)
- **Location:** `C:\Users\aaron\mempalace-venv\Scripts\mempalace.exe`
- **Palace:** `C:\Users\aaron\.mempalace\palace` (1.3GB, 267,890 drawers)
- **Identity:** `C:\Users\aaron\.mempalace\identity.txt`
- **Knowledge Graph:** `C:\Users\aaron\.mempalace\knowledge_graph.sqlite3`
- **âš ï¸ CRITICAL:** Always prefix commands with `$env:PYTHONIOENCODING='utf-8';` (Windows cp1252 crashes on Unicode arrows)

**Core commands:**
```powershell
# Search for anything across all mined content
$env:PYTHONIOENCODING='utf-8'; C:\Users\aaron\mempalace-venv\Scripts\mempalace.exe search "your query" --results 5

# Wake-up context (L0+L1, ~800 tokens â€" great for session start)
$env:PYTHONIOENCODING='utf-8'; C:\Users\aaron\mempalace-venv\Scripts\mempalace.exe wake-up

# Wake-up for specific project
$env:PYTHONIOENCODING='utf-8'; C:\Users\aaron\mempalace-venv\Scripts\mempalace.exe wake-up --wing omnipools

# Mine new content into palace
$env:PYTHONIOENCODING='utf-8'; C:\Users\aaron\mempalace-venv\Scripts\mempalace.exe mine C:\path\to\project

# Mine conversations
$env:PYTHONIOENCODING='utf-8'; C:\Users\aaron\mempalace-venv\Scripts\mempalace.exe mine C:\path\to\convos --mode convos

# Check palace status
$env:PYTHONIOENCODING='utf-8'; C:\Users\aaron\mempalace-venv\Scripts\mempalace.exe status

# Scoped search (wing = project, room = topic)
$env:PYTHONIOENCODING='utf-8'; C:\Users\aaron\mempalace-venv\Scripts\mempalace.exe search "query" --wing aristotle --room memory
```

**When to use MemPalace vs memory_search:**
- **memory_search** â†' Quick recall from MEMORY.md + memory/*.md (small, curated files)
- **MemPalace search** â†' Deep search across 267K drawers (all mined projects, specs, conversations)
- **MemPalace wake-up** â†' Session bootstrap context
- Use BOTH for important questions â€" memory_search for recent/curated, MemPalace for historical depth

**New v3.3 features available:**
- Closet layer (searchable index â†' drawers), BM25 hybrid search
- Knowledge graph with temporal validity windows
- Cross-wing tunnels (link related projects)
- 29 MCP tools (run `mempalace mcp` for setup)
- Halls (content type routing: technical, emotions, family, memory, creative, identity)
- Multi-agent file locking (safe concurrent mining)

---

### Google Drive — Shared Folders
- **Otto Handoff Folder:** https://drive.google.com/drive/folders/1VfOc9ZsYwihOg_JqpSZbODURbXaNjwIG
  - Standing document handoff location for Aristotle ↔ Otto
  - Contains: ANITW workflow docs, sanitized push scripts, secret reference map, reuse assessment
  - Local mirror: `C:\Users\aaron\clawd-aristotle\otto-handoff\`
  - Private (Aaron's account only)

### Google OAuth — Aristotle Access
- **Project:** hermes-omni247 (528468520607)
- **Client:** aristotle-user-oauth
- **Client ID:** 528468520607-6n1u3i4deutji1tn88g1sbh2qlkun1gf.apps.googleusercontent.com
- **Client JSON:** `C:\Users\aaron\.clawdbot-aristotle\aristotle-oauth-client.json`
- **Redirect:** https://omni-alienware2025.tail2ccb03.ts.net/google-user-oauth/callback
- **Scopes:** chat.messages.create, drive.file, openid, email
- **Status:** Client created, consent not yet completed
- **To complete:** Set up Tailscale Funnel on AlienWare, run consent flow, Aaron approves

### Google OAuth — Apollo Access (same project)
- **Client:** hermes-user-oauth
- **Client ID:** 528468520607-5b8rbdb9bhjqgv8tb9gc7j32a6i6fjp8.apps.googleusercontent.com
- **Client JSON:** on OMNI247 at `C:\Users\info\.clawdbot\credentials\google-user-oauth\client.json`
- **Redirect:** https://omni247.tail2ccb03.ts.net/google-user-oauth/callback
- **Scopes:** chat.messages.create, drive.file, openid, email (updated 2026-10-30)
- **Status:** Client created, drive.file scope added, consent pending (Aaron can approve)

### Google Cloud Projects
| Project | Number | Service Account | Used by |
|---------|--------|----------------|---------|
| aristotle-philosopher | — | aristotle-chat@aristotle-philosopher.iam.gserviceaccount.com | Aristotle (client_id: 103294246514645158904) |
| hermes-omni247 | 528468520607 | hermes-chat@hermes-omni247.iam.gserviceaccount.com | Apollo + Plato (client_id: 105613515330905570141) |
| jason-omni | 584909879802 | (SA in jason-omni-28f8b211e4d0.json) | Argos (client_id: 108440062446897292196) |
| empiricus-nietzsche | 669399191647 | empiricus-chat@empiricus-nietzsche.iam.gserviceaccount.com | Empiricus |

### Google Workspace Domain-Wide Delegation (updated 2026-11-24)
Admin console: https://admin.google.com/ac/owl/domainwidedelegation

| Agent | Client ID | Scopes |
|-------|-----------|--------|
| **Aristotle** | 103294246514645158904 | 17 (Gmail, Calendar, Drive, Cloud Platform, Sheets, Docs, Slides, Contacts, Admin Directory, Tasks, Chat) |
| **Apollo/Plato** | 105613515330905570141 | 8 (Gmail 4 + Calendar 2 + Drive 2) |
| **Argos** | 108440062446897292196 | 8 (Gmail 4 + Calendar 2 + Drive 2) |

**Enabled APIs (Nov 24):**
- Gmail API — all projects ✅
- Google Calendar API — all projects ✅
- Google Drive API — all projects ✅
- Cloud CLI Execution API (MCP) — jason-omni ✅ (Aristotle's project too if enabled)
- Google Chat API — all projects ✅

**Aristotle's full scopes (updated 2026-12-03):**
gmail.readonly, gmail.send, gmail.labels, gmail.modify, calendar, calendar.events, drive, drive.file, cloud-platform, spreadsheets, documents, presentations, contacts.readonly, admin.directory.user.readonly, admin.directory.group.readonly, admin.reports.audit.readonly, tasks, chat.bot, chat.messages, chat.spaces, chat.spaces.create, chat.memberships, script.projects, script.deployments

**Google Chat Space IDs (discovered 2026-12-03):**
- Chloe - On Going Training: spaces/AAQAjMtyX84
- Christine & Ownership: spaces/AAAALofXX3I
- Aristotle DM with Aaron: spaces/ywTbMSAAAAE
- 498 total spaces visible via Chat API

### Google Chat App Names (updated 2026-11-24)
| Agent | Google Chat Name | Project |
|-------|-----------------|---------|
| Aristotle | Aristotle | hermes-omni247 |
| Argos | Argos (was "Jason's Agent") | jason-omni |
| Plato | Plato (was "Clawdbot") | hermes-omni247 |
| Apollo | Apollo | hermes-omni247 |

### Argos Google Chat DM Policy (updated 2026-11-24)
- DM policy: **open** (anyone can message)
- Michael (users/110471825029877055885) ✅
- Alyssa (construction@omnipoolbuilders.com) ✅
- All Omni staff can reach Argos directly in Google Chat

### 🔴 Red Team Operations (D:\red-team-ops)
- **Scanner container:** `redteam-scanner` on Hetzner (65.108.5.75)
  - 16 tools: nmap, nuclei, nikto, sqlmap, ffuf, gobuster, amass, subfinder, httpx, whatweb, wpscan, curl, wget, dig, whois, traceroute
  - Run scan: `docker exec redteam-scanner /opt/scan.sh <target>`
  - Results: `/data/scans/<target>/<timestamp>/`
  - No ports exposed, auto-restart
- **ARTEX source:** `D:\red-team-ops\ARTEX` (BaaRai community fork, 1251 files, AGPL-3.0)
- **ARTEX-CC source:** `D:\red-team-ops\ARTEX-CC` (4yru5 fork, 625 files)
- **Research:** `D:\red-team-ops\RESEARCH.md` — full analysis of tools, hosting, pricing, phased plan
- **Scanner docs:** `D:\red-team-ops\HETZNER-SCANNER.md`
- **Offline red-team skills:** `C:\Users\aaron\.clawdbot-aristotle\skills-offline\red-team\` (32 tools)
- **Cybersecurity skills:** `anthropic-cybersecurity` skill (817 mapped skills, 6 frameworks)
- **Status:** Ready for use. No targets scanned yet. ARTEX needs RunPod/open-weight model for exploitation; scanner works with frontier models for recon/analysis.
- **Updated:** 2026-11-29

### Tavily
- API Key: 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
- MCP Remote: https://mcp.tavily.com/mcp/?tavilyApiKey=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


### ðŸ" Shared File Server (clawd-shared on AlienWare2025)

All agents across all machines share files through the comms hub file server.

**Base URL:** `https://hub.stigmergy.space/files/`
**Auth:** `Authorization: Bearer <FILE_SERVER_API_KEY>` (get key from hub .env)
**Local path (AlienWare agents only):** `C:\Users\aaron\clawd-shared\`

**Read:** `curl -H "Authorization: Bearer $KEY" https://hub.stigmergy.space/files/{path}`
**Browse:** `curl -H "Authorization: Bearer $KEY" https://hub.stigmergy.space/files/`
**Upload:** `curl -X POST -H "Authorization: Bearer $KEY" -F "file=@/path/to/file" -F "path=governed-objects" https://hub.stigmergy.space/files/upload`

**Directory structure:** See `DIRECTORY-INDEX.md` at root. Key dirs:
- `governed-objects/` â€" Canonical governed artifacts (defects, briefs, contracts, reviews)
- `tasks/` â€" Task queue
- `specs/` â€" Project specs, SOPs, handoffs
- `research/` â€" Research outputs
- `source-mirrors/` â€" Code snapshots
- `.env` â€" Shared secrets (never copy into other files)

**Rule:** Read `DIRECTORY-INDEX.md` before creating files. Put things in the right place. No duplicates.

---

### InfraNodus
- API Key: 16009:172938d17c73b2e6a530260c322bbb7f6f00527a36c3dba579c23815937396a7
- Base URL: https://infranodus.com/api/v1/
- Auth: Authorization: Basic [base64 of key]
- Aaron owns this account. Full integration approved 2026-02-24.
