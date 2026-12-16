# Steel Man Review: Persistent Cognitive Workspace (WORKBENCH.md)
*Reviewed by: Aristotle subagent | Date: 2026-12-16*
*Task: Tear this idea apart. Be ruthless but constructive.*

---

## The Proposal (Steelmanned First)

Aristotle wants a file — WORKBENCH.md — that auto-loads every session and holds his live working state: active tasks, in-flight operations, context he'd otherwise lose to compaction. The intuition is correct: compaction is lossy, LCM summaries are coarse, and right now a session that dies mid-task leaves no clean "where was I?" record. If this file were maintained perfectly, it would be the best single-line answer to "what was I doing?"

That's the strongest version of the idea. Now let's break it.

---

## Flaw 1: Token Cost — The Unbounded Budget Leak

**Severity: HIGH**

Auto-loaded files are a fixed tax on every session's context window. Right now Aristotle already boots with:
- AGENTS.md (~4K chars)
- TOOLS.md (~25K chars, truncated to ~18K)
- SOUL.md (unknown, estimated 2–4K)
- STATE.md
- MEMORY.md (main session only)
- Daily memory files (1–2 loaded)
- HEARTBEAT.md
- NorthStar boot context injection

That's easily 30–40K chars before the user says a word. Claude Sonnet 4.6's context is ~200K tokens (~800K chars), but the *effective* working context — what's left after boot scaffolding and conversation history — is far smaller. Every char in WORKBENCH.md is a char stolen from actual work.

**The growth problem:** A file designed to capture "real-time working state" will grow. Every task adds entries. If nobody prunes it, it becomes a graveyard of resolved tasks. If Aristotle prunes it himself, that's maintenance burden. If it's pruned automatically, the pruning logic must be correct — and incorrect pruning is worse than no file (you lose state you needed).

**The math:** At 500 chars per task entry, 10 active tasks = 5K chars = ~1,250 tokens, every session, forever. That's not fatal but it's not free either. At 50 entries it starts competing with STATE.md for redundancy and with MEMORY.md for relevance. At 200 entries it's a liability.

**What "too big" looks like:** Bigger than STATE.md (which should be <2K). If WORKBENCH.md exceeds ~3K chars, it's doing STATE.md's job worse.

---

## Flaw 2: Staleness — The Dangerous Lie

**Severity: CRITICAL**

This is the most dangerous failure mode and it's almost guaranteed to occur.

Consider: Aristotle writes `"Currently uploading OmniPools contract to Drive — 60% done"` to WORKBENCH.md. The upload finishes. The session ends. A new session begins. WORKBENCH.md says the upload is in progress. Aristotle reads it, decides not to re-trigger the upload — but actually rereads it and thinks he should check on it, runs a drive query, wastes time, or worse: starts a *second* upload and creates a duplicate.

**Staleness is insidious because:**
1. The file *looks* authoritative — it's in the workspace, it's loaded at boot
2. It was correct when written — the agent that wrote it isn't lying
3. The error is temporal — "true then, false now" — which is the hardest class of bug to catch
4. There's no TTL, no staleness marker, no verification step in the boot sequence

**The worst cases:**
- `"I have sudo elevation cached"` — but it expired 3 compactions ago
- `"Upload to Drive in progress, don't trigger again"` — it finished 2 hours ago
- `"Waiting for Aaron to confirm before proceeding"` — he already confirmed in another session
- `"GitHub PAT stored at /tmp/pat.txt"` — that session's /tmp is long gone
- `"Comms hub is down, retrying in 30s"` — it came back up 4 sessions ago

The file would need every entry timestamped AND every entry verified on load. That's an execution step, not a file read. If verification is skipped (and it will be — agents are lazy about maintenance under load), you get false confidence. False confidence is worse than no information.

**The heartbeat analogy:** HEARTBEAT.md has this problem mildly — stale check timestamps. But heartbeat tasks are inherently ephemeral and low-stakes. WORKBENCH.md by design holds high-stakes state ("I was in the middle of X"). Stale state at higher stakes = higher blast radius.

---

## Flaw 3: Redundancy — We Already Have This, Poorly

**Severity: HIGH**

Let's count the existing persistence layers and what they cover:

| Layer | Purpose | Active? |
|-------|---------|---------|
| SOUL.md | Identity, values, personality | ✅ Works |
| STATE.md | Current task + next task + blockers | ✅ Works but underused |
| MEMORY.md | Curated long-term memory | ✅ Works but only main session |
| memory/YYYY-MM-DD.md | Raw daily logs | ✅ Works |
| HEARTBEAT.md | Periodic check state | ✅ Works |
| LCM summaries | Compacted conversation history | ✅ Works but coarse |
| Identity thread | NorthStar continuity | ✅ Works |
| NorthStar boot context | Phase/goal state | ✅ Injected automatically |

**STATE.md is the real answer here.** STATE.md already exists for exactly this purpose: "Current task, next task, blockers." If WORKBENCH.md is needed, it means STATE.md is being used wrong or not updated faithfully. The fix is to fix STATE.md discipline, not add a file.

**What WORKBENCH.md would actually be:** A more detailed STATE.md with more fields. That's not a new file — that's a STATE.md schema upgrade.

**The 7-layer problem:** Each new file added to boot is a new thing that can:
- Fall out of sync with other files
- Contradict other files (WORKBENCH.md says task A is active; STATE.md says it's done)
- Create reconciliation work at session start
- Get forgotten during maintenance ("I updated STATE.md but forgot WORKBENCH.md")

Adding layer 8 without retiring or merging an existing layer is pure complexity tax.

---

## Flaw 4: Security — Active State Contains Secrets

**Severity: MEDIUM-HIGH**

A file that captures "real-time working state" will naturally accumulate sensitive material:
- API keys discovered mid-task ("I fetched the KEYRING and found X")
- Intermediate credentials ("staging token = abc123, expires in 2h")
- File paths that reveal infrastructure layout
- Authentication state ("drive OAuth token refreshed, good until 15:00")
- Personal data being processed ("summarizing Aaron's medical notes in /tmp/notes/")

KEYRING.md is separately managed and explicitly marked as the credential store. But WORKBENCH.md would accrete credentials organically as side effects of active work — not because someone deliberately put them there, but because working state references working credentials.

**The file is in the workspace repo.** That means:
- It's git-tracked (unless .gitignored)
- It could be committed and pushed
- It's visible to any agent that gets workspace access
- If it syncs to hub.stigmergy.space, it's on a remote server

**KEYRING.md** has exactly this problem — it's a concentration of secrets in one place. WORKBENCH.md would become a *dynamic* version of that risk, with secrets entering and potentially never being cleaned up.

**Mitigation required if built:** Must be .gitignored. Must have explicit "no credentials" policy. Must be audited on every write. That's overhead.

---

## Flaw 5: Complexity — The Boot Sequence Grows More Fragile

**Severity: MEDIUM**

Aristotle's boot sequence is already non-trivial. Adding WORKBENCH.md means:

1. **One more file to read** — adding latency and tokens to every session start
2. **One more file to maintain** — agents under time pressure skip maintenance; this file will rot
3. **One more potential conflict source** — WORKBENCH.md says X, STATE.md says Y, what wins?
4. **One more failure mode** — file doesn't exist (new setup), file is corrupted, file is empty
5. **One more thing in AGENTS.md** — the boot instructions need updating to mention it
6. **Subagent confusion** — subagents load workspace context too; they'd read WORKBENCH.md and potentially act on stale main-session state

**The subagent problem is subtle and serious.** This very session is a subagent. I loaded TOOLS.md, AGENTS.md, SOUL.md, STATE.md. If WORKBENCH.md existed and said "currently running a database migration — do not restart the DB," a subagent tasked with "restart the DB" would face conflicting instructions. The file is scoped to main-agent state but subagents read it. No current mechanism disambiguates this.

---

## Flaw 6: The Alternative Is Better

**Severity: This is the real answer**

The core problem WORKBENCH.md solves is: *"I lost context on compaction and don't know where I was."*

The right fix is a **pre-compaction hook** that auto-writes a snapshot to STATE.md before LCM compacts the conversation. This would:

1. **Solve the actual problem** — state is captured at the moment of compaction, when it's freshest and most accurate
2. **Use an existing file** — no new persistence layer, no new boot burden
3. **Be atomic** — the snapshot is written at a known moment (pre-compaction), not drifted across multiple task writes
4. **Be bounded** — STATE.md has a natural size budget; it already exists and already has discipline around it
5. **Avoid the staleness trap** — the snapshot is explicitly "state as of compaction N" with a timestamp
6. **Require no ongoing maintenance** — the hook writes it; it's always current-as-of-last-compaction

**What the enhanced STATE.md looks like:**

```markdown
# STATE.md
*Last compaction snapshot: 2026-12-16 23:00 MST*

## Active Task
[task description + where I was + what's left]

## Next Task  
[...]

## Blockers
[...]

## In-Flight Operations (verify before acting)
- Drive upload: VERIFY STATUS before assuming complete/incomplete
- Comms hub: Last known state was UP as of 23:00

## Session Context (from last compaction)
[2-3 sentence summary of what was happening]
```

This costs zero new files, zero new boot overhead, and solves 90% of WORKBENCH.md's stated purpose.

---

## Verdict

**The idea is bad as proposed. The underlying problem is real. Here's the ranked fix:**

### Option A: Enhance STATE.md + Add Pre-Compaction Hook (Recommended)
- Add a "Session Context" section to STATE.md
- Build/request a pre-compaction LCM hook that writes to STATE.md automatically
- Add explicit "In-Flight Operations — VERIFY" section
- Cost: minimal. Benefit: solves the real problem. No new file.

### Option B: WORKBENCH.md with Hard Constraints (Acceptable if A is unavailable)
If a pre-compaction hook isn't possible today, WORKBENCH.md could work with strict rules:
1. **Hard size cap: 2,000 chars max.** If it exceeds this, the agent must prune before adding.
2. **Every entry must have a timestamp and an expiry** (e.g., `expires: 2026-12-17` or `expires: session-end`)
3. **Boot verification step required** — not just "read file" but "verify each in-flight claim before trusting it"
4. **Explicitly .gitignored**
5. **Never contains credentials, keys, tokens, or file paths to sensitive resources**
6. **Subagents explicitly instructed to ignore it** (or it's excluded from subagent context)
7. **Merged with STATE.md quarterly** — WORKBENCH.md feeds STATE.md, doesn't replace it

### Option C: Don't Build It (If discipline is the real problem)
If Aristotle isn't updating STATE.md faithfully, WORKBENCH.md won't be maintained either. A second underused file is worse than a first underused file. Fix the habit, not the toolchain.

---

## The One-Line Verdict

> **WORKBENCH.md is STATE.md with worse constraints and higher risk. Fix STATE.md. Build the pre-compaction hook. Skip the new file.**

---

*Review complete. Filed to memory/steelman-cognitive-workspace.md.*
