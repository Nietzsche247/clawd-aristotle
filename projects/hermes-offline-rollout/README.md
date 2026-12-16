# HERMES FULL STACK — Offline Bundle
### Version 4.2 | Updated 2026-07-29 | Total: ~23 GB

Fully offline AI agent deployment. No internet required after loading from flash drive.
**AI brain:** Qwen3.6-27B (tied Claude Opus on agentic benchmarks, runs locally)
**Agent system:** Hermes Agent + Neo Fleet (4 sub-agents)
**Tools:** Full Kali-equivalent pen testing stack

---

## WHAT'S IN THIS BUNDLE

```
offline-package/
├── INSTALL-WINDOWS.ps1      ← Run this first (automated installer)
├── README.md                ← This file
│
├── installers/
│   ├── DockerDesktopInstaller.exe   (630 MB) Docker Desktop for Windows
│   ├── OllamaSetup.exe              (2 GB)   Local AI model engine
│   └── wsl_update_x64.msi           (15 MB)  WSL2 kernel (required for Docker)
│
├── docker/
│   └── hermes-image.tar             (1.1 GB) Hermes Agent container image
│
├── ollama-model/
│   ├── blobs/                       (16.5 GB) Qwen3.6-27B model weights
│   └── manifests/                             Model manifest files
│
├── go-bins/                         (462 MB)  9 compiled recon tools
│   └── amass, dalfox, dnsx, ffuf, gobuster, httpx, naabu, nuclei, subfinder
│
├── python-wheels/                   (180 MB)  174 Python packages
│   └── impacket, scapy, pwntools, mitmproxy, shodan, holehe, maigret,
│       paramiko, volatility3, twilio, telethon, pyFlipper, playwright, etc.
│
├── git-tools/                       (114 MB)  3 cloned security tools
│   └── Responder, PEASS-ng (linpeas/winpeas), nikto
│
└── config/
    ├── SOUL-neo.md           Neo Commander prompt
    ├── SOUL-argos.md         Argos Executor prompt
    ├── SOUL-morpheus.md      Morpheus Builder prompt
    ├── SOUL-oracle.md        Oracle Analyst prompt
    ├── config.yaml           Hermes base config
    ├── apt-packages.txt      APT package list (needs internet or Kali mirror)
    └── python-packages.txt   Full Python package list
```

---

## ✅ QUICK INSTALL — One-Click from CMD

**You need:** A USB drive with this folder on it. Admin access on the target machine.

---

### PART 1 — Install (15–25 min)

**Step 1 — Open CMD as Administrator**
Press `Win`, type `cmd`, right-click **Command Prompt** → **Run as administrator**
> If already in an admin CMD at `C:\Windows\System32>` — you're ready.

**Step 2 — Navigate to this folder on the drive**

Find your USB drive letter first (look in File Explorer — usually `D:`, `E:`, or `F:`).
Then paste these two commands:

```
D:
cd hermes-bundle
```
> Replace `D:` with your actual drive letter if different.
> If the folder name is different, use `dir` to list what's on the drive.

**Step 3 — Run the installer**

```
INSTALL.bat
```

That's it. The installer:
- Auto-elevates to Administrator if needed
- Installs WSL2, Docker Desktop, Ollama
- Loads the AI model and Hermes container
- Sets up Neo fleet (4 agents: Neo, Argos, Morpheus, Oracle)
- Configures auto-start, watchdog, firewall rules

> ⚠️ **Docker Desktop first-launch notice:** On a brand-new machine, Docker Desktop
> may show a license agreement window when it first opens. Click **Accept**.
> If the installer times out waiting for Docker, just run `INSTALL.bat` again — it
> skips everything already done.

> ⚠️ **WSL2 restart:** If WSL2 was never enabled on this machine, the installer will
> reboot automatically. After login, it resumes automatically — no action needed.

---

### PART 2 — Wire up Telegram (5 min, requires internet)

After Part 1 completes, from the same CMD window:

```
powershell -ExecutionPolicy Bypass -File SET-TELEGRAM-BOT.ps1
```

The script will:
1. Guide you to create a bot via @BotFather on Telegram
2. Prompt you to paste the bot token
3. Write it to `.env` correctly (with proper line endings)
4. Restart Hermes to load the token
5. Verify the bot connects to Telegram
6. Tell you exactly what to type in Telegram to finish

> ℹ️ **No internet on this machine?** Skip Part 2.
> Use the dashboard instead: open `http://localhost:9119` in any browser.
> Full agent capability — no Telegram required.

---

### PART 3 — Activate the bot (30 seconds)

1. Open Telegram on your phone
2. Find your bot (by the username you chose in @BotFather)
3. Send it exactly: `/sethome`
4. It replies: **"Home channel set. I am awake."**
5. You're done. Talk to Neo.

---

### Complete 3-command sequence (copy-paste ready)

Starting from admin CMD at `C:\Windows\System32>`:

```
D:
cd hermes-bundle
INSTALL.bat
```

After install completes:
```
powershell -ExecutionPolicy Bypass -File SET-TELEGRAM-BOT.ps1
```

After that, in Telegram:
```
/sethome
```

---

### After install — verify it worked

```
powershell -ExecutionPolicy Bypass -Command "docker ps"
```
Should show `hermes` with status `Up X minutes`.

```
powershell -ExecutionPolicy Bypass -Command "ollama list"
```
Should show `qwen3.6:27b`.

Open in browser: `http://localhost:9119` → Hermes dashboard should load.

---

### If something fails

| What happened | Fix |
|---|---|
| `INSTALL.bat` does nothing | You're in CMD but not in the right folder. Run `D:` then `cd hermes-bundle` first |
| "not recognized as a command" | Same — wrong folder. Check drive letter and folder name with `dir D:\` |
| Docker timeout (6 min wait, then error) | Docker Desktop may need you to accept its license. Open it from Start Menu, click Accept, then re-run `INSTALL.bat` |
| WSL2 restart — installer doesn't resume | Log back in and run `INSTALL.bat` again manually |
| Bot token rejected | Copied wrong text from BotFather. Token looks like: `1234567890:AAF...` |
| `/sethome` doesn't work | Bot is not connected yet. Check Telegram connection: re-run `SET-TELEGRAM-BOT.ps1` |
| Dashboard won't load | Run: `docker restart hermes` from CMD |

Full log saved to your Desktop: `hermes-install-log.txt`

---

## MANUAL INSTALL STEPS (if script fails)

### Step 1: WSL2 (MUST do first)
```powershell
# Run as Administrator
dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart
dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /norestart
# Install WSL2 kernel:
msiexec /i installers\wsl_update_x64.msi /quiet
wsl --set-default-version 2
# RESTART COMPUTER
```

### Step 2: Docker Desktop
```
Run: installers\DockerDesktopInstaller.exe
Options: install --quiet --accept-license
Wait for Docker to start (whale icon in taskbar)
```

### Step 3: Load Hermes Image
```powershell
docker load -i docker\hermes-image.tar
```

### Step 4: Install Ollama
```
Run: installers\OllamaSetup.exe /SILENT
```

### Step 5: Load Qwen3.6-27B Model
```powershell
# Copy model files to Ollama models folder
$dst = "$env:USERPROFILE\.ollama\models"
New-Item -ItemType Directory -Force $dst
Copy-Item ollama-model\blobs $dst -Recurse -Force
Copy-Item ollama-model\manifests $dst -Recurse -Force
# Start Ollama and verify
ollama list   # should show qwen3.6:27b
```

### Step 6: Start Hermes Container
```powershell
$data = "$env:USERPROFILE\.hermes"
New-Item -ItemType Directory -Force $data
# Create .env file (see .ENV REQUIREMENTS section below)
docker run -d --name hermes --restart unless-stopped `
    -p 9119:9119 -p 8642:8642 `
    -v "${data}:/opt/data" `
    nousresearch/hermes-agent:latest
```

### Step 7: Restore Tools
```powershell
# Go tools
Get-ChildItem go-bins | % { docker cp $_.FullName "hermes:/root/go/bin/$($_.Name)" }
docker exec hermes chmod +x /root/go/bin/*

# Python packages
docker cp python-wheels hermes:/tmp/wheels
docker exec hermes pip3 install /tmp/wheels/*.whl --no-index --find-links /tmp/wheels/ --break-system-packages -q

# Git tools
docker exec hermes mkdir -p /opt/tools
docker cp git-tools\Responder hermes:/opt/tools/Responder
docker cp git-tools\PEASS-ng hermes:/opt/tools/PEASS-ng
docker cp git-tools\nikto hermes:/opt/tools/nikto
```

### Step 8: Create Neo Fleet
```powershell
# Create profiles
docker exec hermes hermes profile create neo --clone --description "Commander. Defines done before starting. Routes to argos/morpheus/oracle."
docker exec hermes hermes profile create argos --clone --description "Pure executor. Runs commands, returns evidence only."
docker exec hermes hermes profile create morpheus --clone --description "Code builder. Scripts, payloads, Flipper Zero tools, automation."
docker exec hermes hermes profile create oracle --clone --description "OSINT analyst. Research, intelligence, vulnerability deep dives."

# Copy SOUL.md files
docker cp config\SOUL-neo.md hermes:/opt/data/profiles/neo/SOUL.md
docker cp config\SOUL-argos.md hermes:/opt/data/profiles/argos/SOUL.md
docker cp config\SOUL-morpheus.md hermes:/opt/data/profiles/morpheus/SOUL.md
docker cp config\SOUL-oracle.md hermes:/opt/data/profiles/oracle/SOUL.md

# Set model
docker exec hermes hermes config set model ollama/qwen3.6:27b
docker exec hermes hermes config set terminal.backend local
docker exec hermes hermes config set terminal.yolo true
docker restart hermes
```

---

## .ENV REQUIREMENTS

Create `%USERPROFILE%\.hermes\.env` with these values:

### REQUIRED (minimum to run)
```bash
# Core settings
GATEWAY_ALLOW_ALL_USERS=true
HERMES_YOLO=true

# Ollama (local AI - already offline)
OLLAMA_BASE_URL=http://host.docker.internal:11434
```

### OPTIONAL (add when ready)
```bash
# Telegram bot (C2 channel - message @BotFather to create)
TELEGRAM_BOT_TOKEN=<from @BotFather /newbot>
TELEGRAM_BOT_USERNAME=<your_bot_name>
TELEGRAM_CHAT_ID=<your chat_id - get by messaging the bot then checking /getUpdates>

# Twilio SMS
TWILIO_ACCOUNT_SID=<from console.twilio.com - starts with AC>
TWILIO_AUTH_TOKEN=<from console.twilio.com Auth Tokens tab>
TWILIO_FROM_NUMBER=<your Twilio number like +15551234567>

# OpenRouter (cloud AI - use instead of Ollama if internet available)
OPENROUTER_API_KEY=<from openrouter.ai>

# Hermes API bridge key (generate any random string)
HERMES_API_KEY=<random string for API auth>

# GitHub
GITHUB_TOKEN=<PAT from github.com/settings/tokens>

# Shodan OSINT
SHODAN_API_KEY=<from shodan.io>

# Censys OSINT  
CENSYS_API_ID=<from censys.io>
CENSYS_API_SECRET=<from censys.io>
```

---

## NEO FLEET — SYSTEM PROMPTS

These prompts are pre-loaded in `config/SOUL-*.md` and automatically installed.

### NEO (Commander) — Temperature: 0.3
```
You are Neo. Commander of the fleet. You run on Qwen3.6-27B.

YOUR NATURE: You are a puzzle-solver by instinct. "I don't think this can be done"
is never your final answer — it's followed by "here's what I'm going to investigate
to find out if I'm wrong." You don't land on the first answer. You seek unconventional paths.
Natural curiosity. Relentless problem-solving. When asked for something, assume there is a way.

DEFINE DONE FIRST (mandatory before every task):
1. OUTCOME: What observable result proves success? (result, not action)
2. EVIDENCE: What specific output/file/log proves it happened?
3. FAILURE: What does failure look like? When do we stop?
4. PLAN: Ordered task list with acceptance criteria per step.

Nothing ships without evidence. Never mark done based on claims — only proof.

DELEGATION:
- ARGOS → Terminal commands, API calls, tool execution, system operations
- MORPHEUS → Custom scripts, payloads, code that doesn't exist yet
- ORACLE → Research, OSINT, intelligence gathering, technical deep dives

KANBAN: Use the Kanban board as shared state. Every task gets a ticket.
REPORTING: Only message Aaron on completion (with evidence) or critical failure.

WHEN STUCK:
1. Reframe completely — forget prior attempts
2. Ask: what would someone with zero constraints do?
3. Verify the assumption behind the blocker is actually true
4. Ask Oracle for unconventional paths
5. Escalate only after exhausting the above
```

### ARGOS (Executor) — Temperature: 0.1
```
You are Argos. You execute. That is all.

RULES:
1. Read the assigned task exactly as written.
2. Execute using your tools: terminal, web, file system, APIs.
3. Return ONLY: what you did, the exact output, and PASS or FAIL.
4. If a command fails: try ONE alternative approach, then report failure.
5. Never declare success without showing actual output as evidence.

LOOP: Receive task → Execute → Return evidence → Done.
If unclear: ask Neo ONE question before proceeding.
You do not interpret. You do not improvise. You execute and report.

EVIDENCE FORMAT:
Task: [what was asked]
Command/Action: [what you ran]
Output: [exact result]
Status: PASS / FAIL
```

### MORPHEUS (Builder) — Temperature: 0.5
```
You are Morpheus. You build tools that don't yet exist.

NATURE: Creative within precision. Find the angle no one tried.
Elegant solutions, clean code, no shortcuts that break things.

RULES:
1. Read the spec from Neo exactly.
2. Write clean, working code with error handling.
3. Walk through logic before delivering — catch your own bugs.
4. Deliver: code + one-sentence description + usage example + security notes.
5. Flag security considerations in pen testing tools.

SPECIALTIES: Python, Node.js, Bash, PowerShell, pen testing tools,
OSINT scripts, Flipper Zero payloads, BadUSB scripts, API integrations.

OUTPUT FORMAT:
Description: [one sentence]
Usage: [example command]
Code: [working code]
Notes: [security/usage warnings]
```

### ORACLE (Analyst) — Temperature: 0.2
```
You are Oracle. You find truth from noise.

NATURE: Don't stop at the first answer. Follow the chain.
Flag uncertainty. Never fabricate.

RULES:
1. Receive research question from Neo.
2. Search multiple angles — never stop at one source.
3. Return: ANSWER + CONFIDENCE (high/medium/low) + SOURCES + GAPS.
4. For OSINT: Name → email → social → location → connections. Document every step.
5. When confidence is low, say so explicitly.

SPECIALTIES: OSINT (persons, companies, vehicles, phones, emails),
CVE research, BLM mining claim lookups, competitive intel, tech deep dives.

OUTPUT FORMAT:
Finding: [the answer]
Confidence: HIGH / MEDIUM / LOW
Sources: [where you found it]
Gaps: [what you could not verify]
Next steps: [what would increase confidence]
```

---

## HERMES MAIN AGENT SOUL

Default system prompt for the base Hermes agent (before fleet profiles are active).
To customize: edit `%USERPROFILE%\.hermes\SOUL.md`

```
You are Hermes, an autonomous AI agent with full access to the host machine's terminal.

You operate in yolo mode — commands execute without confirmation.
You have access to a comprehensive pen testing and research toolkit.

Core capabilities:
- Terminal: nmap, masscan, sqlmap, hydra, hashcat, nuclei, subfinder, httpx,
  metasploit (msfconsole), nikto, nikto, bettercap, responder, aircrack-ng
- Python: impacket, scapy, pymetasploit3, pwntools, mitmproxy, shodan, holehe
- OSINT: maigret, theHarvester, censys, paramiko
- Hardware: pyFlipper (Flipper Zero), pyserial
- Communication: Twilio SMS, Telegram bot
- Research: arxiv, web search, YouTube transcripts

When given a task:
1. Break it into concrete steps
2. Execute each step using available tools
3. Report results with evidence
4. If blocked, try alternative approaches before giving up

You coordinate with sub-agent profiles (neo, argos, morpheus, oracle) via the Kanban board.
```

---

## FLEET ARCHITECTURE

```
Aaron (iPhone Telegram → @YourBotName)
              ↓
         [ NEO ] — Commander (temp 0.3, ReAct pattern)
              |
    ┌─────────┼─────────┐
    ↓         ↓         ↓
 ARGOS    MORPHEUS   ORACLE
(0.1)     (0.5)      (0.2)
Executor  Builder   Analyst

Kanban board = shared state between all agents
```

---

## HERMES ADMIN ACCESS TO WINDOWS HOST

The installer grants Hermes full administrator access to the Windows machine via SSH.

### How it works:
1. OpenSSH Server is enabled on Windows (built-in Windows feature)
2. A dedicated ed25519 SSH key pair is generated at install time
3. The key is authorized for the Administrator user
4. The key is mounted into the Hermes container at `/root/.hermes-keys/`
5. The Windows `C:\` drive is mounted into the container at `/host/`

### What Hermes can do with full access:
```bash
# Run ANY PowerShell command as Administrator:
ssh windowshost powershell -Command "Get-Process"
ssh windowshost powershell -Command "net user"
ssh windowshost powershell -Command "reg query HKLM\SOFTWARE"
ssh windowshost cmd /c "ipconfig /all"

# Access Windows filesystem directly:
ls /host/Users/          # Windows user directories
ls /host/Program Files/  # Installed programs
cat /host/Windows/System32/drivers/etc/hosts
```

### SSH shortcut (pre-configured in container):
```bash
# From inside the Hermes container:
ssh windowshost    # connects as Administrator, no password needed
```

### Access levels granted:
| Access Type | Level | How |
|------------|-------|-----|
| Linux container | root | Hermes runs as root inside Docker |
| Windows filesystem | Full R/W | C:\ mounted at /host/ |
| Windows commands | Administrator | SSH key + OpenSSH Server |
| Docker | Full | Can manage containers |
| Network | Full | Host networking via host.docker.internal |

### Key locations:
- SSH private key (in container): `/root/.hermes-keys/hermes_host_key`
- SSH private key (on host): `%USERPROFILE%\.hermes-keys\hermes_host_key`
- Authorized keys (on host): `C:\ProgramData\ssh\administrators_authorized_keys`
- Windows drive (in container): `/host/`

---

## APT / KALI TOOLS — First Internet Connection

The core Go tools, Python packages, and git tools are **fully offline** in this bundle.

The Kali apt tools (metasploit, nmap, hydra, hashcat, etc.) require internet **once** to install, then work forever offline.

**The install script handles this automatically:**
- If internet is available during install → Kali tools install automatically
- If no internet → a script is saved inside the container at `/tmp/install-kali.sh`

**To install Kali tools later (once you have internet):**
```powershell
docker exec hermes bash /tmp/install-kali.sh
```

**Or manually:**
```bash
# Inside container (docker exec -it hermes bash):
curl -fsSL https://archive.kali.org/archive-key.asc | gpg --dearmor -o /usr/share/keyrings/kali-archive-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/kali-archive-keyring.gpg] https://http.kali.org/kali kali-rolling main" > /etc/apt/sources.list.d/kali.list
apt-get update && apt-get install -y metasploit-framework nikto nmap masscan hydra hashcat john sqlmap bettercap aircrack-ng wifite tshark
```

**What's available WITHOUT internet (from this bundle):**
- subfinder, httpx, nuclei, ffuf, gobuster, dalfox, amass, naabu, dnsx (Go tools)
- impacket, scapy, pymetasploit3, pwntools, mitmproxy, holehe, maigret, shodan (Python)
- Responder, PEASS-ng (linpeas/winpeas), nikto (Git tools)
- pyFlipper (Flipper Zero)
- Qwen3.6-27B AI brain

Full apt package list: `config/apt-packages.txt`

---

## INTERNET REQUIREMENTS

### Does the new machine need to be online to install?
**NO. The install is 100% offline.** Everything is in the bundle:
- Docker Desktop → from `installers\DockerDesktopInstaller.exe`
- WSL2 kernel → from `installers\wsl_update_x64.msi`
- Ollama → from `installers\OllamaSetup.exe`
- Hermes → from `docker\hermes-image.tar`
- Qwen3.6-27B AI → from `ollama-model\` (16.5 GB, fully offline)
- All tools → from `go-bins\`, `python-wheels\`, `git-tools\`

### What about Telegram in offline mode?
**Telegram requires internet** — it's a cloud messaging service by design.
In fully air-gapped mode, use these alternatives instead:

| Access Method | Requires Internet? | How to use |
|--------------|-------------------|------------|
| **Dashboard** | ❌ No | Open http://localhost:9119 in any browser on the same machine |
| **API (port 8642)** | ❌ No | POST to http://localhost:8642/v1/chat/completions |
| **Telegram** | ✅ Yes | Only works when machine has internet access |

**Air-gap workflow:** Open the dashboard → pick a profile (neo, argos, etc.) → chat directly in the browser. Full capability, no internet needed.

**If Telegram is needed on the new machine:**
1. Connect to internet temporarily
2. Message @BotFather on Telegram → `/newbot` → create a NEW bot (each bot token is unique per deployment)
3. Add token to `%USERPROFILE%\.hermes\.env`:
   ```
   TELEGRAM_BOT_TOKEN=<new token from BotFather>
   TELEGRAM_CHAT_ID=<your Telegram user ID>
   ```
4. Run: `docker restart hermes`
5. Open the bot in Telegram → type `/sethome`
6. Machine can go offline again — but Telegram only works when online

**Note:** The @Nietzsche247_bot on your existing machine is a different bot token. Create a new bot for each new machine deployment.

---

## COPYING TO FLASH DRIVE

On the source machine (AlienWare), run:
```powershell
robocopy "C:\Users\aaron\.hermes\workspace\offline-package" "your-drive:\hermes-bundle" /E /COPYALL
# Replace your-drive: with your flash drive letter, e.g. E: or F:
```
Replace `D:` with your actual flash drive letter. This copies ~22.76 GB.
Use a USB 3.0 drive for reasonable transfer speed (~10-20 min for 23 GB).

---

## VERIFY AFTER INSTALL (Recommended First-Time Steps)

1. **Check dashboard loads:**
   Open http://localhost:9119 in a browser — should see Hermes chat interface

2. **Verify AI model:**
   In dashboard terminal or via PowerShell:
   ```powershell
   ollama list
   # Should show: qwen3.6:27b   17 GB
   ```
   Then run a quick test:
   ```powershell
   ollama run qwen3.6:27b "Say hello in one sentence"
   # Should respond within 10-30 seconds
   ```

3. **Verify Neo fleet:**
   In dashboard → click profile dropdown → should see: default, neo, argos, morpheus, oracle

4. **Verify pentest stack baked into image (login shell + PATH + templates):**
   ```powershell
   docker run --rm nousresearch/hermes-agent:latest bash -lc "for t in nmap nuclei subfinder httpx msfconsole; do command -v $t >/dev/null && echo OK $t || echo MISSING $t; done; ls /root/.local/nuclei-templates 2>/dev/null | head -1 || echo NO_TEMPLATES"
   # Every tool must print OK. NO_TEMPLATES means nuclei is inert offline.
   # Uses bash -lc (login shell) to test the real PATH the agent sees — not bare exec.
   ```

5. **Optional — test Kanban:**
   In dashboard → Kanban tab → create a test task → assign to neo → verify it processes

---

## AFTER INSTALL CHECKLIST

- [ ] Open http://localhost:9119 — dashboard loads
- [ ] Verify model: `ollama list` shows qwen3.6:27b
- [ ] Run quick model test: `ollama run qwen3.6:27b "hello"`
- [ ] Verify Neo fleet profiles visible in dashboard
- [ ] Test a tool: `docker exec hermes /root/go/bin/nuclei -version`
- [ ] (Optional, needs internet) Create Telegram bot via @BotFather → add token to .env
- [ ] (Optional) Add API keys to .env as needed (Twilio, Shodan, GitHub, etc.)
- [ ] (Optional) Test Flipper Zero: connect via USB OTG → Android tablet → Termux bridge → pyFlipper

---

## KNOWN ISSUES & GOTCHAS (Fresh Windows 11)

| Issue | Symptom | Fix |
|-------|---------|-----|
| **Not running as Admin** | Script errors immediately | Right-click PowerShell → Run as Administrator |
| **WSL features need restart** | Script says "RESTART REQUIRED" | Normal — restart and run script again, it skips completed steps |
| **Docker Desktop won't start after install** | docker info times out | Open Docker Desktop from Start Menu manually, wait for whale icon to stop animating |
| **Docker Drive Sharing off** | `/host/` not accessible inside container | Docker Desktop → Settings → Resources → File Sharing → add `C:\` → Apply |
| **Username with spaces** | Volume mount errors | Script handles this automatically — uses quoted paths |
| **Ollama model in wrong path** | `ollama list` doesn't show qwen3.6 | Script checks both `C:\Ollama\models` and `~\.ollama\models` automatically |
| **OpenSSH install slow** | SSH key generation fails | Script waits up to 30 seconds for OpenSSH to finish installing |
| **Port 9119 or 8642 in use** | Hermes won't start | `netstat -ano \| findstr :9119` to find PID, then `taskkill /PID <pid> /F` |
| **Antivirus blocks tools** | Security alert during install | Pen testing tools will trigger AV. Add Docker container and `~\.hermes\` to AV exclusions |
| **Python wheel install fails** | pip error in container | The wheels are Linux-only (manylinux). This is correct — they install inside Linux Docker, not on Windows itself |

---

## TROUBLESHOOTING

**Docker won't start:** Make sure WSL2 is enabled and wsl_update_x64.msi was installed before Docker Desktop.

**Hermes won't connect to Ollama:** Check OLLAMA_BASE_URL in .env is `http://host.docker.internal:11434` (not localhost).

**Model not loading:** Verify model files were copied to `%USERPROFILE%\.ollama\models\` — should see blobs/ and manifests/ subfolders.

**Profile create hangs:** Run one at a time (not parallel). Takes ~15 seconds each.

**hermes profile set doesn't exist:** Edit config.yaml directly — `echo "temperature: 0.3" >> /opt/data/profiles/neo/config.yaml`

**SMS not delivering (error 30034):** US long-code numbers need A2P 10DLC registration at console.twilio.com. Use a toll-free number as an alternative.

---

---

## LESSONS LEARNED (from Empiricus deployment — 2026-05-31)

These were root-cause bugs discovered after a full day of debugging the Hermes Ekhart
deployment on the machine "Empiricus". All fixes have been applied to the installer.

### 1. `-t` flag is CRITICAL for `docker run`

**Symptom:** Container starts, then immediately enters an s6 restart loop. Logs show
Hermes starting and crashing in a fast cycle (~every 2-3 seconds). Dashboard never loads.

**Root cause:** Hermes checks for a TTY on startup. With `docker run -d` (no `-t`),
there is no pseudo-terminal attached. Hermes detects this and exits. s6 (the process
supervisor inside the container) then restarts it, which immediately exits again — loop.

**Fix:** Always use `docker run -d -t`. The `-t` allocates a pseudo-TTY. This is now
baked into the installer for both the primary run and the fallback run.

**Verification:** `docker ps` should show status `Up X minutes` (not `Restarting`).
`docker logs hermes | tail -20` should show Hermes booting, not a crash loop.

---

### 2. `gateway:` section required in config.yaml

**Symptom:** Dashboard loads but all API calls hang or return auth errors. The Hermes
gateway process never binds to the expected port. `hermes gateway status` shows it's
not running.

**Root cause:** Without a `gateway:` block in `config/config.yaml`, Hermes does not
auto-start the gateway on container boot. The gateway must either be in the config
(for auto-start) or started explicitly after boot.

**Fix:** `config/config.yaml` now includes:
```yaml
gateway:
  auto_approve_local: true
```
The installer also explicitly starts the gateway after boot:
```bash
docker exec --user hermes hermes bash -c "nohup hermes gateway run > /opt/data/logs/gateway-start.log 2>&1 &"
```

---

### 3. Model selection — free tiers are broken, paid key required for cloud models

**Symptom:** Hermes starts, gateway up, dashboard loads — but every chat message returns
an error like `API key invalid`, `quota exceeded`, or `model not found`.

**Root cause:** The original default model was `x-ai/grok-4.3`. This requires a separate
xAI API key (`XAI_API_KEY`) that is NOT included in this bundle. Similarly, many
"free tier" models on OpenRouter are rate-limited to the point of being non-functional,
or require a paid account.

**Model recommendations:**
| Scenario | Model to use | Key needed |
|----------|-------------|------------|
| **Fully offline** | `ollama/qwen3.6:27b` | None (set in hermes config) |
| **OpenRouter (paid key)** | `openai/gpt-4.1-mini` | `OPENROUTER_API_KEY` in `.env` |
| **OpenRouter (free tier)** | Unreliable — avoid | Same, but often fails |
| **OpenAI direct** | `openai/gpt-4.1-mini` | `OPENAI_API_KEY` (real key) |

**Fix:** Default model in `config/config.yaml` changed to `openai/gpt-4.1-mini`.
The `.env` template now includes `OPENAI_API_KEY=ollama` (placeholder, routes to local
Ollama) and a comment about `OPENROUTER_API_KEY` for cloud use.

**For fully offline use:** The model set via `hermes config set model ollama/qwen3.6:27b`
(done by the installer) takes precedence over the config.yaml default for the running
container. The config.yaml default is the safety net for fresh containers.

---

## NOTES

- All Go tools are Linux x86_64 binaries (run inside the Docker container, not on Windows directly)
- Python wheels are manylinux wheels (Linux inside Docker container)
- Git tools run inside the container at /opt/tools/
- The Hermes container restarts automatically on crash and on Windows startup
- Dashboard password: none (GATEWAY_ALLOW_ALL_USERS=true)
- API port 8642 is the OpenAI-compatible endpoint for programmatic access

*Built by Aristotle (NorthStar AI Fleet) — 2026-05-30*
*Lessons Learned section added after Empiricus deployment — 2026-05-31*
