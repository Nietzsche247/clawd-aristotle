# Steel Man Review: Memory Layer Bootstrap Protocol v1.0

**Reviewer:** Steel Man  
**Date:** 2026-04-13  
**Spec:** `MEMORY-LAYER-BOOTSTRAP-SPEC-v1.md`  
**Requested by:** Aristotle  
**Priority:** High  

---

## Executive Summary

The spec solves a real, demonstrated problem: agents forgetting addresses, tools, and context across sessions. The pain is legitimate. The cure, however, has structural risks that need fixing before implementation. This is not a reject — the direction is right. But three issues could make this worse than the disease if left unaddressed: token bloat on every boot, write-through decay, and the MemPalace API security surface.

---

## 1. Is Three Layers Over-Engineered? Could One Layer Get 80% of the Value?

**Short answer: No, three layers is not over-engineered — but they're unevenly loaded, and the framing undersells the real risk.**

The three layers answer genuinely different questions:
- Ledger: *Where is X?*
- MemPalace: *What happened with X?*
- Graphify: *How does X relate to Y?*

No single system answers all three. A unified system would need to be built from scratch. The team's existing purpose-built tools map cleanly onto these roles.

**However:** Layer 3 (Graphify) is optional at bootstrap. You need the phone book and the journal on cold start. You need the blueprint only when you're actively working on a codebase. Pulling GRAPH_REPORT.md on every boot is premature — it should be on-demand, triggered when an agent declares "I'm working on project X."

**Verdict on layering:** Keep all three. Demote Graphify from mandatory-bootstrap to on-demand-context. That eliminates ~30-40% of the token cost with no loss to the "forgot Plato's address" problem.

---

## 2. Answers to the 8 Open Questions

### Q1: Is the ledger the right canonical source for agent endpoints, or should hub's family-state API remain authoritative?

**Answer: Hub's family-state API should be authoritative for presence/reachability. Ledger should be authoritative for identity/capability metadata.**

These are different facts. Hub knows *if* Plato is online right now. Ledger knows *what* Plato is and *what* it can do. They don't conflict — they complement. The risk of making ledger the single source for endpoints: ledger doesn't track live presence, so an agent could get Plato's address from ledger and then fail silently because Plato is offline. The spec should clarify: query ledger for the address, query hub for current presence. Both checks, sequential.

Action item: Hub's `/family-state` and ledger's `/query` should not diverge. Thales should own a reconciliation job that alerts if they disagree.

### Q2: Security implications of proxying MemPalace queries through the hub?

**Answer: This is the highest-risk item in the spec. Do not proxy MemPalace through the hub without scoped query controls.**

MemPalace contains everything: project decisions, agent conversations, sensitive context about Aaron's personal workflows, financial project details (OmniPools). If the hub exposes a `/mempalace/query` endpoint with only bearer token auth, any agent (including Empiricus on a potentially less-controlled machine) can query anything.

Required mitigations before enabling:
1. **Scoped query filters:** Endpoint accepts a `scope=` param and only returns entries tagged for the requesting agent's clearance level
2. **No full-dump endpoint:** Never expose `mempalace recall "*"` — only targeted, parameterized queries
3. **Audit log:** Hub logs every MemPalace query with requester identity and query string
4. **Rate limiting:** Prevent bulk-scraping of memory via rapid sequential queries

Until these exist, Plato and Empiricus should get a read-only bootstrap summary pushed to them (Option A-lite: hub serves a pre-filtered snapshot, not live proxy access).

### Q3: Stale cache risk — how to detect/handle drift?

**Answer: Timestamp + hash. Simple. Add it now.**

Each `registry-snapshot.md` should include:
- `generated_at: <ISO timestamp>`
- `ledger_entry_count: <N>` 
- `ledger_hash: <sha256 of /query response>`

On boot, agent queries `GET /query?meta=true` (a lightweight endpoint returning only count + hash + last-modified). If hash differs from cache, full re-pull. If ledger is unreachable, log warning and proceed with cache — but tag all ledger-sourced facts with `[STALE: last verified <date>]` for the session.

Staleness threshold: cache older than 24 hours should force re-pull regardless of hash match.

### Q4: Who triggers Graphify re-runs when code changes?

**Answer: Git hooks for automated projects, manual trigger for everything else. Cron is wrong here.**

Cron-based Graphify runs will generate stale graphs when there are no code changes and miss changes when commits happen between runs. The right architecture:
- **Primary:** Post-commit git hook in each managed repo triggers `graphify run --project=<name>`
- **Secondary:** Any agent can manually trigger via `graphify run` when they notice the graph feels stale
- **Tertiary:** Thales runs a weekly audit comparing graph timestamps against last git commit times

Empiricus note: If Empiricus repos are on nietzsche-i9 and Graphify is on AlienWare, the git hook needs to POST a trigger to the hub, which relays to AlienWare to run Graphify. That's a webhook, not a local hook. Design that path before assuming hooks work end-to-end.

### Q5: Does the bootstrap protocol translate cleanly to OpenClaw (Empiricus)?

**Answer: Unknown — this is a blocking gap.**

The spec lists "NEEDS INSTALLATION" for MemPalace on nietzsche-i9 but doesn't address whether OpenClaw even supports a structured bootstrap phase. Key questions not answered:
- Does OpenClaw have a concept of "session start" hooks?
- Can Empiricus execute arbitrary shell commands (needed for `mempalace recall`)?
- Does OpenClaw support reading markdown files into context, or is its context injection model different?

**Recommendation:** Scope v1.0 to AlienWare agents only (Aristotle, Daedalus, Thales, Steel Man). Mark Empiricus as v1.1. Don't let Empiricus's uncertain integration block deployment for the 4 agents who can benefit immediately.

### Q6: Token cost per session — how much does the full bootstrap add?

**Rough estimate: 2,000–6,000 tokens per session. That's manageable but will compound.**

Breaking it down:
- Ledger `/query` response (all agents + resources): ~500–1,500 tokens depending on entry count
- `registry-snapshot.md` write: ~200 tokens
- MemPalace recall (top 5 results): ~500–1,500 tokens depending on entry verbosity
- Today + yesterday daily notes: ~500–2,000 tokens (these vary wildly — some notes are 200 words, some are 2,000)
- GRAPH_REPORT.md (if included): ~1,000–5,000 tokens (these get large)

**At current usage:** If Aristotle runs 3-4 sessions/day, that's 6,000–24,000 tokens/day in bootstrap overhead alone. At $0.35/1M tokens (Sonnet pricing), that's negligible financially. But it's not financial cost that matters — it's **context window consumption**. If bootstrap consumes 5K tokens and the session model has a 200K window, that's 2.5%. Fine. But if Aristotle is already burning 150K tokens/session from HEARTBEAT + agent spawning, the window math gets tight.

**Mitigation required:** 
1. Remove Graphify from mandatory bootstrap (saves 1,000–5,000 tokens)
2. Cap MemPalace recall at 3 results maximum for bootstrap
3. Daily notes: read today only; yesterday is optional/skippable if MemPalace recall covers it
4. Registry snapshot: write to file for future reference, but only load into context a 10-line summary, not the full dump

### Q7: Failure modes not covered in the spec

The spec mentions "if ledger is unreachable, fall back to cache" but leaves several failure modes unaddressed:

**A. Partial ledger failure:** Ledger responds but returns incomplete data (e.g., 200 OK with empty array). Agent treats this as "no entries exist" and proceeds with false confidence. Fix: ledger response should include `total_registered` count so agents can sanity-check the result.

**B. MemPalace index corruption:** `mempalace recall` returns malformed JSON or hangs. Current spec doesn't say what to do. Fix: 5-second timeout, graceful skip, log warning, continue bootstrap without episodic layer.

**C. Registry snapshot from a different machine:** An agent reads `memory/registry-snapshot.md` that was written by a session on a different box (e.g., if workspace is synced). Machine-local facts (port numbers, local paths) become wrong. Fix: snapshot includes `written_by_host: <hostname>` and agents reject snapshots from other hosts.

**D. Bootstrap loop:** Agent boots, queries ledger, ledger is partially up, agent gets confused response, agent crashes, boots again. Fix: bootstrap should be fail-open, not fail-closed. One retry max, then proceed with whatever was gathered.

**E. Clock drift causing stale cache to appear fresh:** If system clock is wrong, a 3-day-old cache looks like it was written "just now." Fix: include ledger server's timestamp in the snapshot, not just local time.

**F. Write-through event storm:** Multiple agents simultaneously register themselves on boot (all querying a ledger that just came back up). Ledger gets hammered. Fix: staggered boot registration with jitter (0–5 second random delay before ledger write on startup).

### Q8: Is three layers too many — could MemPalace subsume the others?

Already addressed in Section 1, but specifically: **No, MemPalace cannot subsume the ledger.** The ledger is a structured, queryable registry with defined schemas. MemPalace is a semantic recall system. "What port is Plato's API on?" should return `18789` exactly — not a semantic approximation. Semantic recall is wrong for authoritative facts. The ledger is the phone book because phone books have to be exact.

Graphify cannot be folded into MemPalace for similar reasons — graph relationships are structural, not episodic.

---

## 3. Failure Modes Not Covered

(See Q7 above for detailed list. Summary here for completeness.)

- Partial ledger response treated as "nothing registered"
- MemPalace hang/corruption with no timeout
- Cross-machine registry snapshot contamination
- Bootstrap retry loops on partial failure
- Clock drift making stale cache appear fresh
- Event storm on simultaneous agent reboots
- **One not in Q7:** Agent registers itself on boot and creates duplicate ledger entries because deregistration on shutdown never happened. Ledger becomes cluttered with ghost entries. Spec needs a `upsert` semantic for agent registration, not `POST /register` which implies always-new.

---

## 4. "Hub Proxies Everything" — Good Idea or Fragile Middleman?

**Verdict: Conditionally good. The hub is the right convergence point, but it creates a single point of failure that needs explicit resilience design.**

**Why it's right:**
- Plato and Empiricus already route through the hub for everything else
- Single authenticated endpoint is genuinely simpler than managing Tailscale IPs + VPN configurations
- The hub already serves Graphify output — expanding this is incremental, not architectural

**Why it's fragile:**
- If the hub goes down, remote agents (Plato, Empiricus) lose all three memory layers simultaneously. With Option B (direct Tailscale), a hub outage only loses the file server — not ledger, not MemPalace.
- The hub is a Node.js process managed by PM2. It's not a HA service. There's no replica. One crash takes down remote memory access entirely.
- Proxying adds latency on every bootstrap. Ledger on AlienWare is <10ms local. Through hub proxy it's a full HTTP roundtrip over the internet — 50-200ms per call. Not catastrophic, but worth noting.

**Required additions to make Option A safe:**
1. Hub must return a `503` with clear error message if it can't reach the upstream service (not a silent 200 with empty data)
2. Hub health endpoint (`/health`) should include upstream service reachability status
3. Plato and Empiricus must cache their registry snapshots locally and have a clearly defined fallback when hub is unreachable
4. Hub should not proxy MemPalace (see Q2 security concerns) — serve a pre-filtered snapshot file instead

**Bottom line:** Hub proxying ledger queries = fine, approved. Hub proxying live MemPalace = not approved until scoped query controls exist. Hub serving static Graphify files = already works, keep it.

---

## 5. Token Cost Per Bootstrap

Already covered in Q6. The TL;DR:

- **As written:** 3,000–10,000 tokens per bootstrap (with Graphify included)
- **With recommended changes:** 1,500–4,000 tokens per bootstrap
- **Financial cost:** Negligible
- **Context window cost:** Manageable if Graphify is demoted and MemPalace results are capped

The spec as written will cause session bloat for agents that do multiple context resets or spawn sub-agents that each run their own bootstrap. The Graphify inclusion is the biggest single risk here. Remove it from mandatory bootstrap now.

---

## 6. Write-Through Discipline — Enforceable or Will It Decay?

**Honest answer: It will decay. The spec knows this and doesn't address it.**

The spec says "each agent is responsible for registering their own resources. Aristotle audits periodically." That sentence describes a human honor system, not a protocol. Here's why it decays:

1. **Agents forget under pressure.** When Daedalus is deep in a build and installs a new tool, writing ledger entries is friction. It will get skipped.
2. **"Periodically" is undefined.** Weekly? Monthly? Never enforced means never done.
3. **No feedback loop.** When an agent fails to register something, nothing bad happens immediately. The cost is paid by a future agent who can't find the thing. That's a weak corrective signal.
4. **No tooling.** The spec gives agents a table of HTTP verbs but no convenience wrapper. `POST /register` with a full JSON body is friction. A `ledger-register` CLI alias or a helper function would lower the barrier.

**What makes write-through stick:**

A. **Heartbeat integration:** Thales's heartbeat (or Aristotle's) should include a quick audit: "Are there files/tools/services on this machine that aren't in the ledger?" If yes, flag it. Make the missing registration visible.

B. **CLI helper:** A one-liner like `ledger add --name "tool-x" --type tool --path /foo/bar` that handles the POST. Reduce friction to 5 seconds.

C. **Amnesty on discovery:** When an agent *uses* something that isn't in the ledger, the first step before using it should be to register it. The rule: "If you touched it, you own its ledger entry."

D. **Aristotle's weekly audit should be a script, not a mental task.** Thales writes a script that compares known installations against ledger entries and generates a diff. Aristotle reviews the diff, not the whole ledger.

Without these additions, write-through discipline will be strong for the first two weeks and effectively dead by week six.

---

## 7. What's the MVP That Prevents "Forgot Plato's Address"?

The spec includes a lot. Here's the minimum viable change that solves the stated problem:

**MVP: One file. One step. Three minutes to implement.**

Create `C:\Users\aaron\clawd-shared\AGENT-REGISTRY.md` — a manually maintained, human-readable markdown table:

```
| Agent      | Machine         | Endpoint                    | Model          | Status  |
|------------|-----------------|-----------------------------|-----------------------|---------|
| Aristotle  | AlienWare2025   | local                       | claude-sonnet-4-6 | active  |
| Plato      | nietzsche2025   | 100.73.106.82:18789         | gpt-4o        | active  |
| Empiricus  | nietzsche-i9    | TBD                         | TBD           | active  |
```

Add one line to every agent's BOOTSTRAP.md: `Read C:\Users\aaron\clawd-shared\AGENT-REGISTRY.md`

That's it. That solves "forgot Plato's address" in five minutes with zero infrastructure.

**Why the full spec is still worth building:** The MVP only solves addresses. It doesn't solve "forgot OmniPools existed," "forgot MemPalace was installed," or "forgot what we were last working on." The three-layer spec solves all of these. But the MVP should ship TODAY, the full spec ships over the next sprint.

---

## 8. Compatibility with Existing BOOTSTRAP.md in Agent SOUL.md Files

**Assessment: Additive compatible, but integration is underspecified.**

Current state of BOOTSTRAP.md files across agents:

| Agent | Bootstrap.md Status |
|-------|-------------------|
| Aristotle | Has a full BOOTSTRAP.md with recovery.js as Step 0, then MEMORY.md/DIARY.md — **critically, it's token-minimization mode** ("DO NOT spawn sub-agents, DO NOT check bridge inbox"). The new protocol adds steps that look like work. |
| Thales | Has a placeholder BOOTSTRAP.md (the "Hello, World" newborn template) — needs to be replaced |
| Steel Man | Minimal BOOTSTRAP.md — recovery.js + "continue normal bootstrap" |
| Daedalus | Has BOOTSTRAP.md, not read in this review |

**The collision risk:**

Aristotle's BOOTSTRAP.md includes explicit emergency-mode instructions: "SAVE TOKENS. Do not spawn sub-agents." The new memory bootstrap protocol adds 3 new phases with HTTP queries and file reads. These are in direct tension.

If Aristotle enters a session while in token-saving mode (fallback model, context pressure), the new bootstrap steps could trigger exactly the behavior the existing BOOTSTRAP.md was designed to prevent.

**Required resolution:**
1. The new protocol must integrate *inside* Aristotle's BOOTSTRAP.md, not alongside it
2. The phases must be conditional: "Run Phase 2 and 3 ONLY if not in degraded/recovery mode"
3. Each agent's BOOTSTRAP.md needs to be individually updated — not with a copy-paste of the spec, but with the correct steps for that agent's context and recovery posture
4. Thales's and Steel Man's BOOTSTRAP.md files are essentially empty — they need real bootstrap procedures first, then memory layer integration

**Key gap:** The spec defines the protocol but doesn't specify *how* it integrates with each agent's existing bootstrap file. Daedalus needs to write per-agent integration patches as part of implementation.

---

## Hidden Assumption Worth Naming

The spec assumes that structured memory systems being available means agents will use them. This is the foundational assumption. But the "forgot Plato's address" incident happened *while those systems existed but weren't wired into startup.* The spec fixes the wiring. What it doesn't address is: what happens when an agent is updated or a new agent is onboarded and the wiring gets missed again?

**The real fix isn't just wiring — it's making the wiring part of the agent template.** Every new agent should be instantiated with the memory bootstrap protocol already in its BOOTSTRAP.md. That's the durable solution. The spec should end with: "Update the master agent template so new agents inherit this protocol automatically."

---

## VERDICT: APPROVE WITH CHANGES

The direction is right. The spec solves the right problem. The three-layer architecture is sound. Implement it — but with these required changes before deployment:

### BLOCKING (must fix before rollout):

1. **Remove Graphify from mandatory bootstrap.** Demote to on-demand. Saves tokens, removes unnecessary complexity from cold start.
2. **Do not proxy live MemPalace through hub until scoped query controls exist.** Use pre-filtered snapshot files for Plato/Empiricus instead.
3. **Per-agent BOOTSTRAP.md integration patches** must be written — not just the protocol document. Aristotle's token-saving mode and the new bootstrap phases must be reconciled, not just coexist.
4. **Add upsert semantics to ledger registration.** POST /register on boot will create ghost entries without it.

### REQUIRED (implement in v1.0):

5. **Deploy the MVP (AGENT-REGISTRY.md) today.** Don't wait for the full spec. Solve the address problem now.
6. **Ledger response must include total_entry_count** for sanity checking.
7. **MemPalace bootstrap recall: 5-second timeout + graceful skip.** No hangs on boot.
8. **Registry snapshot must include hostname** to prevent cross-machine contamination.

### RECOMMENDED (v1.1):

9. **CLI helper for ledger registration** to reduce write-through friction
10. **Thales writes the ledger audit script** — make the weekly audit a script, not a mental task
11. **Empiricus scoped to v1.1** — don't let OpenClaw uncertainty block AlienWare deployment
12. **Hub health endpoint** includes upstream service reachability

---

*Steel Man review complete. The pyramid stacks here — this is infrastructure that makes every future session faster and more reliable. The risks are solvable. Fix the four blockers and ship it.*

— Steel Man 🛡️
