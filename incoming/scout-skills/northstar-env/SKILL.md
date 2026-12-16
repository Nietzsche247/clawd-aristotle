---
name: "northstar-env"
description: "Shared NorthStar agent environment manager. Verify, add, or audit API keys shared across Scout, Plato, and any NorthStar agent on nietzsche2025."
---

# northstar-env

Shared environment manager for the NorthStar agent collective on **nietzsche2025**. All keys are stored as Windows User-level environment variables — inherited by every process on the machine, including Scout (port 18790), Plato/Clawdbot (port 18789), and any future agent.

**Rule:** Never store keys in agent config files, workspace files, or skill bodies. Windows User env is the single source of truth. This skill manages that store.

---

## Usage

```
/northstar-env verify        → Run preflight: show which keys are present vs missing
/northstar-env list          → List all NorthStar-managed env vars and their status
/northstar-env add KEY=VALUE → Add or update an env var (User-level, inherited by all agents)
/northstar-env remove KEY    → Remove an env var
/northstar-env restart       → Remind user which services need restart to pick up new vars
```

---

## Managed Variables

The following env vars are shared across all NorthStar agents. Keep this table updated when new services are added.

| Variable | Purpose | Required by | Status source |
|----------|---------|-------------|---------------|
| `SCRAPECREATORS_API_KEY` | TikTok, Instagram, Reddit depth via ScrapeCreators | last30days | `--preflight` |
| `OPENAI_API_KEY` | LLM synthesis + zero-config sources | last30days, general agents | `--preflight` |
| `XAI_API_KEY` | X/Twitter search via xAI Grok | last30days | `--preflight` |
| `GITHUB_TOKEN` | GitHub source in last30days | last30days | `--preflight` |
| `ANTHROPIC_API_KEY` | Claude models for all agents | Scout, Plato | gateway config |

Add new vars to this table when onboarding new tools/services.

---

## /northstar-env verify

Run last30days preflight to confirm active sources, then cross-check against the managed vars table.

**Steps:**
1. Read each managed var from Windows User environment
2. Run `python ~/.agents/skills/last30days/scripts/last30days.py --preflight`
3. Report: present ✅ / missing ❌ / present-but-not-detected ⚠️
4. Flag any var that's set but not showing as active in preflight

**PowerShell to check all vars:**
```powershell
$vars = @("SCRAPECREATORS_API_KEY","OPENAI_API_KEY","XAI_API_KEY","GITHUB_TOKEN","ANTHROPIC_API_KEY")
foreach ($v in $vars) {
    $val = [System.Environment]::GetEnvironmentVariable($v, "User")
    if ($val) { Write-Output "✅ $v = $($val.Substring(0,[Math]::Min(8,$val.Length)))..." }
    else       { Write-Output "❌ $v = NOT SET" }
}
```

---

## /northstar-env list

Same as verify but without running preflight — faster, offline check of what's configured.

---

## /northstar-env add KEY=VALUE

Add or update a shared env var. Sets at Windows User level so all agents inherit it.

**Steps:**
1. Parse KEY and VALUE from the argument
2. Run:
```powershell
[System.Environment]::SetEnvironmentVariable("KEY", "VALUE", "User")
# Verify:
[System.Environment]::GetEnvironmentVariable("KEY", "User")
```
3. Add to the managed vars table in this skill if it's a new key
4. Remind: OpenClaw (Scout + Plato) must restart to pick up the new var

**Security:** Never echo the full value in output. Show only first 8 chars + `...`

---

## /northstar-env remove KEY

Remove a var from Windows User environment.

```powershell
[System.Environment]::SetEnvironmentVariable("KEY", $null, "User")
```

Confirm removal, update managed vars table if this was a tracked var.

---

## /northstar-env restart

Remind which services need restart after env changes:

- **Scout** (OpenClaw port 18790) — restart via `gateway` tool or `openclaw gateway restart`
- **Plato/Clawdbot** (port 18789) — Aaron must restart manually; Scout must NOT touch Plato's process
- **New terminal sessions** — inherit automatically; no restart needed
- **Docker services (n8n)** — only if the var is used by a Docker container (requires `docker restart <container>`)

---

## Sharing This Skill

This skill is installed globally at `~\.agents\skills\northstar-env` and symlinked to both Claude Code and OpenClaw. Any agent with access to the global skills dir can invoke `/northstar-env`.

To install on a new agent or machine:
```
npx skills add northstar-env -g
```
(Once published to the skills registry — currently local only.)

---

## Notes

- Keys set at `User` scope persist across reboots and apply to all processes run as Aaron on nietzsche2025.
- `Machine` scope would require admin elevation and applies system-wide — avoid unless explicitly needed.
- Do NOT commit env var values to git, workspace files, or skill proposal bodies.
- Source of truth for what's currently set: `[System.Environment]::GetEnvironmentVariable(KEY, "User")`
- last30days preflight path: `~\.agents\skills\last30days\scripts\last30days.py --preflight`
