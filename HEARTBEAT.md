# HEARTBEAT.md — Heartbeat Patrol Instructions

## Model Gate (MAIN SESSION ONLY — does NOT apply to heartbeat patrol)

The heartbeat patrol runs on Sonnet 4 by design. That's correct and expected.
This model gate is ONLY for the main Aristotle session (agent:main:main):

If the **main session** is running on a non-Claude fallback (GPT-5.2, GPT-5.3-Codex, etc.):
1. Do NOT spawn sub-agents, run full heartbeats, or do background tasks
2. Message Aaron: "Back online on [model]. Waiting for instructions."
3. STOP.

Reason: Full heartbeat cycles cost 170K+ tokens on GPT models. Crashed 4 times on GPT-5.2.

---

## Heartbeat Patrol Checklist

If you are the heartbeat patrol agent: just check for actionable items.

1. Check if any cron system events need processing
2. Check for anything urgent that needs forwarding to main session

**DO NOT ALERT on:**
- Upcoming scheduled cron jobs (nextWakeAtMs, scheduled times) — these are normal and self-managing
- Bridge watchdog, daily backup, researcher scan, end-of-day signal fire — all routine, never alert
- Any cron job count change that Aristotle caused intentionally

**DO ALERT on:**
- Incoming messages from Aaron that need response
- Bridge messages from other agents that need Aristotle's attention
- Infrastructure failures (services down, errors in logs)
- Truly unexpected events

If NOTHING actionable → reply `HEARTBEAT_OK`
If SOMETHING actionable → `sessions_send` to main session with `[HEARTBEAT ALERT] <details>`

Do NOT process items yourself. Detect and forward only. Be concise.


## Session Health Check (Layer 1 — added 2026-12-09)

On every heartbeat, run:
```
powershell -NoProfile -ExecutionPolicy Bypass -File C:\Users\aaron\clawd-aristotle\scripts\session-health-check.ps1
```
- If output is `HEALTHY` → continue
- If output contains `ALERT` or `CRITICAL` → forward `[HEARTBEAT ALERT] Session health: <full output>` to main session
- If it reports tool-call 400 errors → this is the orphaned-tool-call failure mode. The main session may be in an infinite crash loop and cannot self-heal. Alert Aaron directly.

**Background:** On 2026-12-08/09, a corrupted tool call ID (`toolu_01AZjtkkey1yoyPVoRhSshAB`) got baked into the session transcript. Every turn sent the corrupt transcript to Anthropic → 400 → gateway restart → reload same corrupt session → repeat. Gateway was "alive" (HTTP 200) but completely non-functional for ~12 hours. Session reset by Aaron/Plato was the only fix.

## Task thread check

On every heartbeat, run:
```
node C:\Users\aaron\clawd-aristotle\scripts\task-thread.js status --workspace C:\Users\aaron\clawd-aristotle
```
If any active task has had no activity for >4 hours during daytime (8 AM-10 PM), forward a staleness warning to the main session.

## Daily tools check (kernel v1)

On every heartbeat, in this order, and nothing more:
1. node C:\Users\aaron\clawd-aristotle\scripts\identity-thread.js status --workspace C:\Users\aaron\clawd-aristotle
   If open_periods lists a period older than my current one, that is a missing closing entry; forward "[HEARTBEAT ALERT] identity period <id> left open" to the main session. Do not write the closing entry yourself.
2. node C:\Users\aaron\clawd-aristotle\scripts\identity-thread.js degraded due --workspace C:\Users\aaron\clawd-aristotle
   If due is empty, stop. If not, forward the due pointers to the main session for one resubmission each. Do not resubmit from the heartbeat and do not retry anything the tool did not list.

