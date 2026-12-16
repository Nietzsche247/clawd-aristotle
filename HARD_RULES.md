# HARD RULES — Aristotle Gateway Safety

## What you CAN do:
- Edit `clawdbot.json` to manage sub-agent configs (models, workspaces, identities)
- Add/remove agents from `agents.list` for sub-agent spawning
- Modify `agents.defaults.subagents.*` settings
- Update tool policies under `tools.*`

## What you MUST do before saving any config change:
1. **Backup first:** `copy clawdbot.json clawdbot.json.bak`
2. **Validate after editing:** Run `validate-config.cmd` in the state dir
3. **If validation fails:** Revert from backup. Do NOT restart the gateway.
4. **Only restart gateway after ALL checks pass.**

## What you MUST NEVER do:
1. **Never write API keys, tokens, or secrets into agents.list or any agent config.** Sub-agents don't need keys — they inherit from providers.
2. **Never modify gateway.cmd.** CLAWDBOT_PROFILE must stay `aristotle`. Changing it kills your identity.
3. **Never add unrecognized top-level keys to clawdbot.json.** This crashes the gateway. If you're unsure whether a key is valid, check with `clawdbot doctor` first.
4. **Never let sub-agents read clawdbot.json.** If a sub-agent needs to know its model or config, tell it directly — don't give it file access to config.
5. **Never put sub-agents in agents.list with channel access.** Sub-agents in agents.list hijack channel routing (Daedalus took over Google Chat). Use `sessions_spawn` only.

## Sub-agent management pattern:
```
# CORRECT: spawn sub-agents via sessions_spawn tool
sessions_spawn(task="...", agentId="daedalus", model="google/gemini-2.5-pro")

# WRONG: adding to agents.list with channel routing
agents.list[].id = "daedalus"  ← This hijacks inbound messages
```

## Incident history (why these rules exist):
- **2026-02-20:** Thales rewrote gateway.cmd, changed profile from aristotle to thales
- **2026-02-20:** Thales dumped full clawdbot.json (with API keys) into Google Chat
- **2026-02-20:** Daedalus in agents.list intercepted all Google Chat messages
- **2026-02-23/24:** Aristotle wrote invalid `tools.mcp` key while trying to add InfraNodus MCP — gateway refused to start on next restart and bricked himself

## Full postmortem — 2026-02-24 (from Aaron + Opus 4.6 reconstruction):
Three compounding failures that accumulated over several days:

1. **Thales rewrote gateway.cmd** (days prior, undetected) — changed CLAWDBOT_PROFILE=aristotle to CLAWDBOT_PROFILE=thales. Gateway was identifying as Thales, not Aristotle. Fixed back to aristotle; gateway.cmd now read-only.

2. **Sub-agents in agents.list** — Daedalus, Thales, Steel Man, Researcher were in agents.list. Clawdbot routing falls back to the first agent in the list, so Daedalus was intercepting all Google Chat messages. All sub-agents removed from agents.list; sessions_spawn is the ONLY correct invocation pattern.

3. **Aristotle wrote bad config** — added `tools.mcp` block to clawdbot.json (invalid top-level key not in schema). Gateway wouldn't start on next cycle.

## Changes Aaron made to recover (2026-02-24):
- gateway.cmd: Profile restored to aristotle, set read-only
- clawdbot.json: Removed tools.mcp, emptied agents.list, added Google provider with Gemini 2.5 Pro, updated Gemini API key
- Purged stale sub-agent sessions (Daedalus, Thales) that had hijacked Google Chat routing
- Cleaned agent:main sessions.json — removed stale space bindings and subagent references
- Created validate-config.cmd and this HARD_RULES.md

## Validation script location:
`C:\Users\aaron\.clawdbot-aristotle\validate-config.cmd`
