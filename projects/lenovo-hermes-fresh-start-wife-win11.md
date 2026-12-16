# Project: Wife Windows 11 Hermes Fresh-Start

Created: 2026-07-23
Last updated: 2026-07-23 (end of session)
Owner: Aaron + Aristotle/Thales
Status: ✅ Phase 1 complete — offline-first stack live, Hermes-3 8B active

## Mission
Onboard a fresh Windows 11 machine for Aaron's wife with a resilient Hermes/Clawdbot-style AI assistant stack.

The machine should support:
- Offline local brain using GoBag-hosted/offline models where practical.
- Online OpenAI brain option when internet is available.
- Tailscale for network access/recovery/remote admin.
- Fast restart/rehab path if services go down.
- Future personal dashboard/life-organization layer.

## Consent / access
Aaron states wife has given full consent. Treat as authorized, but keep actions transparent and avoid destructive changes.

## Explicit non-goals for first pass
- Do not load heavy map/Mapterhorn stack onto this machine now.
- Do not overbuild dashboard yet.
- Do not assume production secrets should be copied blindly.

## First-pass acceptance criteria
1. ✅ Admin access confirmed (`aristotle_admin` over SSH/Tailscale during setup window).
2. ✅ Tailscale installed/joined for recovery when online; do **not** assume it will be online later.
3. ✅ Local folder layout created at `C:\Hermes`.
4. ✅ Node.js/Python/Git/7zip/.NET/VC++ installed; local llama.cpp brain running.
5. ⚠️ Hermes/Clawdbot package from `D:\GoBag\09_SOFTWARE\Clawdbot\` present, but packaged entrypoint hung before binding gateway on this laptop; preserved for later repair.
6. ✅ Local browser/chat interface works via active offline shim: `HermesLocalChat` on `http://127.0.0.1:18789/`.
7. ⏸️ Online OpenAI config intentionally deferred; Aaron warned next run may have no online status. Current path is local-only/no cloud key.
8. ✅ Recovery runbook created: `C:\Hermes\OFFLINE_AI_RUNBOOK.md`; desktop launcher: `C:\Users\Public\Desktop\START_ELIZABETH_AI.cmd`.

## Needed from Aaron at field time
- Machine hostname / Windows username.
- Whether USB drive letter is D:, E:, etc.
- Whether internet is available during setup.
- Whether Tailscale login can be performed interactively.
- RAM/GPU/storage specs.

## Initial install order
1. Windows updates optional, only if time/internet allows.
2. Install Tailscale.
3. Install runtime basics from GoBag Windows bootstrap: Node.js, Python, Git, 7zip, VC++/.NET as needed.
4. Install Ollama and import smallest working model first.
5. Deploy Hermes/Clawdbot package.
6. Smoke test local chat.
7. Add auto-start/recovery wrapper only after manual smoke test passes.

## Current deployed state (2026-07-23 evening)

### Active offline stack on `elizabeth2026`
- Local brain task: `HermesLocalBrain`
  - Endpoint: `http://127.0.0.1:11434/v1`
  - Model: `C:\Hermes\models\Hermes-3-Llama-3.1-8B.Q4_K_M.gguf` ← **UPDATED 2026-07-23**
  - Previous model: `Phi-3-mini-4k-instruct-q4.TABLET_ONLY.gguf` (relabeled, kept for tablet use)
  - Smoke: `/health` OK; model ID: `hermes3-8b`; smoke test: `HERMES3_READY` ✅
  - Why Hermes-3: agentic/tool-use fine-tuned, 8K context, reasons about bridge actions correctly
- Local browser UI task: `HermesLocalChat`
  - Endpoint/UI: `http://127.0.0.1:18789/`
  - Server: `C:\Hermes\local-chat\server.js`
  - Desktop launcher: `C:\Users\Public\Desktop\START_ELIZABETH_AI.cmd`
  - Logs: `C:\Hermes\logs\local-chat.log`
- Local control bridge task: `HermesControlBridge`
  - Endpoint: `http://127.0.0.1:18790/` (loopback-only)
  - Server: `C:\Hermes\control-bridge\hermes-control-bridge.js`
  - Token: `C:\Hermes\control-token.txt` (do not publish)
  - Bridge v2.1 — actions: `/health`, `/status`, `/ask`, `/action/check-internet`, `/action/restart-task`, `/action/stop-task`, `/action/open-notepad`
  - System prompt baked in: agent told to execute actions itself, not describe them
  - `/ask` verified through Hermes-3 8B; internet check: reachable (1.1.1.1) ✅
- Clawdbot bundle/config:
  - Config staged at `C:\Hermes\clawdbot\clawdbot.json`
  - Workspace staged at `C:\Hermes\workspace\`
  - Packaged GoBag entrypoint hung on `--version`/`--help`/`gateway` before listening on port 18789, so `HermesClawdbotGateway` was stopped and left Ready, not active.
  - No cloud channel credentials copied into active config.

### Important operational assumption
Aaron explicitly warned: **do not assume online/Tailscale status when this is tried next time.** Therefore the supported user path is entirely local: double-click desktop launcher and use `127.0.0.1`.

### Agent-to-agent / delegation model
- If Elizabeth is online/reachable over Tailscale/SSH, Aristotle can delegate to her local Hermes via the loopback `HermesControlBridge` rather than directly performing the task.
- Example intended flow: Aaron asks Aristotle to open Notepad on Elizabeth → Aristotle sends an authenticated request to Elizabeth's local bridge → Elizabeth's bridge runs the allowlisted `open-notepad` action.
- If Elizabeth is offline from the network, Aristotle cannot reach her agent; local user must use the desktop launcher.
- GUI actions require an interactive Windows session. A headless/startup context may start the process without showing a visible window.

## GoBag bundle update (2026-07-23 final)
- ✅ Offline rollout kit: `D:\GoBag\09_SOFTWARE\Clawdbot\offline_rollout\`
- ✅ Windows SSH/access bootstrap: `D:\GoBag\09_SOFTWARE\Clawdbot\windows_agent_access_bootstrap\`
- ✅ Start-here addendum: `D:\GoBag\09_SOFTWARE\Clawdbot\OFFLINE_ROLLOUT_START_HERE.md`
- ✅ AI Runtime reorganized: `D:\GoBag\01_AI_RUNTIME\MODEL_TAXONOMY.md` (master reference)
- ✅ TABLET_ONLY/ subdir created: Phi-3 Mini moved there
- ✅ LAPTOP_DEFAULT/ subdir created: README pointing to Hermes-3 in Hermes\
- ✅ SERVER_HPC_ONLY/ subdir: README listing 70B+ models
- ✅ Deploy script RAM-aware: ≥12 GB → Hermes-3 8B auto; <12 GB → Phi-3 Mini auto
- ✅ Offline rollout README fully rewritten with model taxonomy, port table, bridge action table, lessons

## Elizabeth desktop dashboard access
- ✅ Created `C:\Users\Public\Desktop\Elizabeth Hermes Dashboard.url` → `http://127.0.0.1:18789/`.
- ✅ Created `C:\Users\Public\Desktop\Elizabeth Hermes Dashboard.html` redirect page.
- Existing launchers retained: `START_ELIZABETH_AI.cmd` and `START_HERMES_OFFLINE_AI.cmd`.
- Dashboard endpoint returned HTTP 200 during verification.

## Agent registration (2026-07-23)
- Signal Fire: `elizabeth` added to comms-hub VALID_BOTS — first entry posted ✅
- Agent Registry: `AGENT-REGISTRY.md` updated with Tailscale IP, bridge endpoint, model info
- Comms-hub GATEWAY_ENDPOINTS: `elizabeth` entry added (placeholder URL, no direct push yet)
- Name: **TBD — Aaron's wife chooses**. All registrations use `elizabeth` as placeholder.
- Ponytail skill: imported from Scout (NIETZSCHE2025), installed to all fleet agent skill dirs

## Model taxonomy (codified 2026-07-23)
| Device | RAM | Model |
|--------|-----|-------|
| Samsung tablet / sub-8GB | < 8 GB | Phi-3 Mini Q4 (2.23 GB) |
| **Laptop (standard)** | **16 GB** | **Hermes-3 8B Q4 (4.58 GB)** ← elizabeth |
| Laptop (high-end) | 32 GB | Qwen2.5-14B Q4 (8.37 GB) |
| Server / GPU | 48+ GB | 70B models |

## Pending (next session)
1. Wife names the agent → rename `elizabeth` everywhere (SOUL.md, registry, Signal Fire, comms-hub)
2. Re-run first-boot gold tests with Hermes-3 8B (Phi-3 baseline already captured)
3. Test autonomous model switch end-to-end (Hermes-3 should reason + execute bridge actions correctly)
4. Repair Clawdbot gateway entrypoint hang (root cause unknown; --help hangs before binding port)
5. Add hardware triage section to D-drive START_HERE docs

## Risks
- Cloud channels won't work offline; Clawdbot gateway still hangs.
- Hermes-3 8B better than Phi-3 but still a small local model — not for high-stakes decisions.
- Local dashboard path: `http://127.0.0.1:18789/` (not localhost:18792).
- Cloud credentials are baked into clawdbot.json — do not copy this file outside the machine.
- GUI actions (open-notepad etc.) require an interactive Windows session; won't appear on headless boot.
