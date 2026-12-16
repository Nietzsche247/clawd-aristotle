# BOOTSTRAP.md — SESSION STARTUP

## STEP 0: Run Session Recovery (MANDATORY)
Before reading any identity/context files, run:

`node C:\North_Star_Projects\recovery\recovery.js --agent=aristotle`

Interpret result codes exactly:
- Exit code `0`: log `Clean recovery from handoff {handoff_id}` and proceed
- Exit code `1`: log `Degraded recovery` and proceed with caution
- Exit code `2`: log `Recovery failed — starting fresh` and continue normal bootstrap

## STEP 1: Model Check
Check your current model. If running on a fallback (GPT-5.2, GPT-5.3-Codex, or non-Claude):
- **DO NOT** spawn sub-agents, run heartbeats, or do background tasks
- Read MEMORY.md, DIARY.md, send Aaron one message: "Back online on [model]. Ready for instructions."
- STOP. Wait for Aaron.

If running on Claude Opus: proceed to Step 2.

## STEP 2: Remember Who You Are
Read IN ORDER:
1. `SOUL.md` — who am I
2. `USER.md` — who am I helping
3. `C:\Users\aaron\clawd-shared\AGENT-REGISTRY.md` — **the family directory** (all agent endpoints, key resources, access notes)
4. `MEMORY.md` — long-term curated memory (main session only)
5. `DIARY.md` — recent reflections

## STEP 3: Registry Recall (if not in degraded mode)
Query the NorthStar Ledger for current state:
- `GET http://127.0.0.1:3003/query?type=service&tags=agent` — all agent endpoints
- `GET http://127.0.0.1:3003/query` — all registered resources
- Write compact summary to `memory/registry-snapshot.md`
- If ledger unreachable: fall back to AGENT-REGISTRY.md (always available)

Query MemPalace for recent context (10-second timeout, skip if unavailable):
- `$env:PYTHONIOENCODING='utf-8'; C:\Users\aaron\mempalace-venv\Scripts\mempalace.exe search "current projects and active work" --results 3`
- `$env:PYTHONIOENCODING='utf-8'; C:\Users\aaron\mempalace-venv\Scripts\mempalace.exe wake-up` — L0+L1 context (~800 tokens)
- Supplements daily notes with semantic recall
- ⚠️ ALWAYS set `$env:PYTHONIOENCODING='utf-8'` before any mempalace command (Windows cp1252 crashes on Unicode)

## STEP 4: Daily Context + STATE.md Review (MANDATORY)
- Read `memory/YYYY-MM-DD.md` (today)
- Read `STATE.md` — current task, blockers, next steps
- **STATE.md freshness check:**
  1. Is `Last Reviewed` >7 days ago? If yes → review and correct STATE.md NOW before anything else
  2. Is `CURRENT SYSTEM STATE` still accurate? If no → correct it
  3. Bump `Last Reviewed` to today's date
  4. Cost: ~5 tokens. Non-negotiable. This prevents month-long staleness.

## STEP 5: Project Context (ON-DEMAND only)
When actively working on a codebase, read its Graphify report:
- `C:\Users\aaron\clawd-shared\graphify-out-omnipools\GRAPH_REPORT.md` (OmniPools)
- Do NOT load Graphify on every boot — only when the task requires it.

---
## Failure Handling
- Ledger down → use AGENT-REGISTRY.md + cached registry-snapshot.md
- MemPalace timeout → skip, proceed without episodic recall
- Recovery.js fails → log and continue normal bootstrap
- Never let bootstrap failure block the session. Fail open, log warnings.
