# Memory Layer Bootstrap Protocol — Spec v1.0

**Date:** 2026-04-13
**Author:** Aristotle
**Status:** DRAFT — Pending Steel Man Review
**Problem:** Agents forget critical context on every session reset. Today Aristotle forgot Plato's address, forgot the OmniPools repo existed, forgot MemPalace was installed — all while sitting on three purpose-built memory systems that weren't wired into startup.

---

## THE THREE MEMORY LAYERS

| Layer | System | Question It Answers | Access Method |
|-------|--------|-------------------|---------------|
| **L1: Registry** | NorthStar Ledger | *What exists and where is it?* | `GET http://127.0.0.1:3003/query` (local) or `GET https://hub.stigmergy.space/api/ledger/query` (remote) |
| **L2: Episodic** | MemPalace | *What happened and why?* | `mempalace recall <query>` (local) or API TBD (remote) |
| **L3: Structural** | Graphify | *How do things connect?* | Read `graphify-out/GRAPH_REPORT.md` or `graphify query <q> --graph graph.json` |

### How They Complement Each Other

- **Ledger** is the **phone book** — tells you Plato is at 100.73.106.82:18789 and owns omnipoolsaz.com
- **MemPalace** is the **journal** — tells you OmniPools Track B was the last active work, TB-001 went live in March
- **Graphify** is the **blueprint** — tells you the codebase flows Intake → Parsers → Calculators → Reports

None replaces the other. All three are needed for full context recovery.

---

## BOOTSTRAP PROTOCOL (Per Agent)

### Phase 1: Identity (unchanged)
1. Read SOUL.md — who am I
2. Read USER.md — who am I helping

### Phase 2: Registry Recall (NEW — replaces stale file reading)
3. **Query ledger for all agents:** `GET /query?type=service&tags=agent`
   - Populates: agent names, endpoints, machines, models, capabilities
   - This replaces hardcoded addresses in TOOLS.md / SOUL.md
4. **Query ledger for all resources:** `GET /query` (or filtered by project)
   - Populates: what tools exist, what databases, what services, what projects
   - This replaces relying on memory of past installations
5. **Cache locally:** Write a compact summary to `memory/registry-snapshot.md` (refreshed each session)
   - If ledger is unreachable, fall back to last cached snapshot

### Phase 3: Context Recall (NEW)
6. **Query MemPalace for recent context:** `mempalace recall "current projects and active work"`
   - Returns: recent decisions, active tracks, blockers
   - This replaces reading dozens of daily memory files
7. **Read today + yesterday daily notes:** `memory/YYYY-MM-DD.md`
   - Supplements MemPalace with very recent events that may not be indexed yet
8. **Check Graphify for active projects:** If working on a codebase, read its GRAPH_REPORT.md
   - Available at `clawd-shared/graphify-out/<project>/GRAPH_REPORT.md`

### Phase 4: State (unchanged)
9. Read STATE.md — current task, blockers, next steps
10. Read MEMORY.md (main session only) — long-term curated memory

---

## AGENT-SPECIFIC CONSIDERATIONS

### AlienWare Agents (Aristotle, Daedalus, Thales, Steel Man, Researcher)
- **Ledger:** Direct access at `http://127.0.0.1:3003`
- **MemPalace:** Direct CLI access at `C:\Users\aaron\mempalace-venv\Scripts\mempalace.exe`
- **Graphify:** Direct file access at `C:\Users\aaron\clawd-shared\graphify-out\`
- **All three layers available locally — no network dependency**

### Plato (nietzsche2025)
- **Ledger:** Via hub API at `https://hub.stigmergy.space/api/ledger/query` OR direct if Tailscale route works
- **MemPalace:** NEEDS INSTALLATION on nietzsche2025, OR needs API endpoint exposed from AlienWare
- **Graphify:** Via hub file server at `https://hub.stigmergy.space/files/graphify-out/` OR local copy
- **Bridge:** Most reliable comms channel (ProtonVPN may block direct connections)

### Empiricus (nietzsche-i9)
- **Ledger:** Via hub API (same as Plato)
- **MemPalace:** NEEDS INSTALLATION or API access
- **Graphify:** Via hub file server
- **Platform:** OpenClaw — integration paths may differ from Clawdbot agents
- **Reports to Plato, not Aristotle** — Plato should relay registry context as needed

---

## WRITE-THROUGH DISCIPLINE

**The rule:** When anything changes, it gets registered in the ledger IMMEDIATELY.

| Event | Ledger Action |
|-------|---------------|
| New tool installed | `POST /register` with type, path, owner |
| Agent endpoint changes | `PUT /update/:id` on agent resource |
| Project status changes | `POST /events` with status_update event |
| New capability added | `POST /register` + event |
| Agent goes offline/online | Presence update via bridge |

**Who enforces this:** Each agent is responsible for registering their own resources. Aristotle audits periodically.

---

## REMOTE ACCESS REQUIREMENTS

For Plato and Empiricus to fully participate, we need:

### Option A: Hub Proxies Everything (Recommended)
- Hub already proxies ledger queries (need to verify/enable)
- Hub file server already serves Graphify output
- Add MemPalace query endpoint to hub (new route)
- **Advantage:** Single authenticated endpoint, works through VPN

### Option B: Direct Tailscale Access
- Plato/Empiricus query AlienWare services directly via Tailscale IPs
- **Risk:** VPN interference, multiple endpoints to manage

### Option C: Install Everything Locally on Each Machine
- Each machine gets its own ledger replica, MemPalace instance, Graphify copy
- **Risk:** Sync complexity, data divergence, maintenance overhead

**Recommendation:** Option A. The hub is already the convergence point. Add ledger proxy + MemPalace proxy routes to it.

---

## OPEN QUESTIONS FOR STEEL MAN

1. **Is the ledger the right canonical source for agent endpoints?** Or should the hub's family-state API remain authoritative for that? Could be redundant/conflicting.
2. **MemPalace API exposure:** Security implications of proxying MemPalace queries through the hub? Contains sensitive context.
3. **Stale cache risk:** If an agent boots with a cached registry-snapshot.md and the ledger has changed, how do we detect/handle drift?
4. **Graphify refresh cadence:** Who triggers re-runs when code changes? Manual? Git hooks? Cron?
5. **Empiricus on OpenClaw:** Does the bootstrap protocol translate cleanly to OpenClaw's agent framework?
6. **Token cost:** How much does the full bootstrap add per session? Ledger query + MemPalace recall + GRAPH_REPORT read.
7. **Failure modes:** What happens if the ledger is down on startup? MemPalace corrupt? Hub unreachable?
8. **Is three layers too many?** Could MemPalace subsume the ledger's role? Could Graphify be folded into MemPalace?

---

## SUCCESS CRITERIA

After implementation, the following scenario should NEVER happen again:
- Agent forgets another agent's address
- Agent forgets a tool was installed
- Agent forgets what project was active
- Agent re-discovers something that was already built
- Agent builds something that already exists

**Test:** Cold-start Aristotle with no prior session context. Ask "What's Plato's endpoint?" and "What were we last working on?" Both should be answered from governed systems in < 5 seconds without reading stale markdown files.
