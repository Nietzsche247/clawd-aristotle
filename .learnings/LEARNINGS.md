# Learnings

## 2026-03-26 | correction | NorthStar OS governs ALL work — no exceptions

**Context:** Implemented elevation fix (sudo.ps1 wrapper). Had Steel Man review, verified, documented, committed. But skipped NorthStar governed path — no Ledger event at task start, no recovery bootstrap at session start. Only logged Ledger event retroactively after Aaron asked.

**Correction:** Aaron: "northstar is what we run all projects from. it needs to be our foundational operating system for all tasks. especially infrastructure changes / changes to northstar"

**Learning:** Infrastructure changes to the system that runs everything should get the MOST rigorous NorthStar process, not the least. "Operational maintenance" is not a valid reason to skip the governed path. The Ledger event happens at task START, not as cleanup.

**Action Items:**
1. Always run recovery bootstrap on session start (SOUL.md §NORTHSTAR BOOTSTRAP)
2. Always log task declaration Ledger event BEFORE beginning work
3. Never treat infrastructure/NorthStar changes as exempt from the SOP
4. Update HEARTBEAT.md to include NorthStar compliance reminder

**Priority:** Critical — this is a process discipline issue, not a technical one

**See Also:** Ledger events 01KMNYA6H2VAKS682W4VPE1S31 (retroactive task_complete), 01KMNYNX0GHKPVH9RC6WB2FX1G (lesson_learned)
