# V3 System Architecture — The 8-Layer Stack

*Source: Aaron Baker, 2026-02-27. Canonical reference for all agents.*

---

## Layer Hierarchy & Authority

```
AUTHORITATIVE (source of truth)
  1. Ledger          — Operational spine (events, leases, handoffs, jobs)
  2. Backslash       — Filesystem truth (artifacts, hashes, resume capability)
  3. .md Agent Files  — Semantic truth (meaning, context, identity)

ASSOCIATIVE (recall & cognition)
  4. mem0            — Fast semantic recall, append-only
  5. Ollama          — Local cognitive engine (summarize, embed, draft)

DERIVED (view layers — NEVER authoritative for recovery)
  6. InfraNodus      — Graph context (theme clusters, drift detection)
  7. GitNexus        — Code graph (indexing, dependency mapping)

ENFORCEMENT
  8. Automation      — Supervisor / Immune system (rituals, compliance)
```

---

## 1️⃣ Ledger — The Operational Spine

**What:** SQLite-backed registry of leases, events, handoffs, jobs.
**Why:** Machines must not rely on prose. Ledger is the authoritative event backbone.

**Core Invariants:**
- `events.event_id` is UNIQUE (idempotent writes)
- Two-phase handoff: stage → finalize
- Server stamps `created_at_utc` / `finalized_at_utc`
- Lease requires `renewal_token`
- `handoff_current` provides deterministic "latest pointer"

**Ledger Answers:**
- What is the latest finalized handoff?
- Who holds the lease?
- What jobs are queued?
- Is the system degraded?

---

## 2️⃣ Backslash Artifacts (Filesystem Truth)

**Paths:**
- Local: `C:\clawd\...`
- Shared: `Z:\clawd\...`

**Each handoff contains:**
- `state.json`
- `manifest.json`
- `pointer.json`
- `spool.marker` (local-only success)
- `finalize.marker` (only after ledger finalize)

**Hash Rules:**
- sha256 per file
- `manifest_hash`
- `pointer_hash`
- Server recomputes from Z path during finalize

**Artifacts = resume capability.**

---

## 3️⃣ .md Agent Files (Obsidian Layer)

**Purpose:** Semantic truth. Obsidian stores meaning. Ledger stores authority.

**Required files:**
- `DIARY.md`
- `MEMORY.md`
- Handoff notes

**Each entry should contain:**
- `session_id`
- `handoff_id`
- `status`
- `timestamps`

---

## 4️⃣ mem0 (Local Semantic Memory)

**Purpose:** Fast semantic recall without external API dependence.

**Rules:**
- Every memory has `source_ref` (handoff_id or diary entry)
- Append-only
- Retrieval prioritized by ledger-finalized artifacts

**mem0 = associative recall. Ledger = ground truth.**

---

## 5️⃣ Ollama (Local Cognitive Engine)

**Roles:**
- Summarize state → `state.json`
- Draft DIARY entries
- Generate pointer blocks
- Embed mem0 entries
- Help recovery reconstruction

**LLM does cognition. Code enforces physics.**

---

## 6️⃣ InfraNodus (Graph Context Layer)

**Sits on top of:** Obsidian, Handoff files, possibly mem0 exports

**Purpose:**
- Find theme clusters
- Detect conceptual drift
- Surface hidden relationships

**⚠️ InfraNodus is derived context. Never authoritative for recovery.**

---

## 7️⃣ GitNexus (Code Graph Layer)

**Sits on top of:** Git repositories

**Purpose:**
- Code indexing
- Dependency mapping
- Implementation traceability

**Answers:** "Where in code does lease enforcement happen?" / "Where is finalize ordering implemented?"

**⚠️ View layer, not source of truth.**

---

## 8️⃣ Automation / Supervisor (Immune System)

### Ritual A — End Session
Stage → replicate → finalize → marker → pointer event

### Ritual B — Recovery
1. Query ledger latest finalized
2. Validate hashes
3. Restore minimal seed context

### Ritual C — Compliance
Detect drift between:
- Obsidian
- `state.json`
- Ledger

Monitor:
- WAL backlog
- Lease expiry
- Job queues

**Supervisor enforces. Humans work.**

---

## Current System State (as of 2026-02-27)

### What EXISTS:
- Ledger schema + proof harness
- Lease renewal_token enforcement
- UNIQUE(event_id)
- Server-side finalize hash verification
- WAL durability proof
- InfraNodus live
- Dashboard UI skeleton

### What does NOT yet exist:
- Fully integrated supervisor wiring in production runtime
- Automatic spool-complete on shutdown
- Full live `/healthfacts` wired to Ledger
- End-to-end ritual automation deployed

### Status: **Proof-complete. Not yet production-integrated.**

---

## Recovery Protocol (Post-Compaction)

1. Query Ledger for latest finalized handoff
2. Pull associated `pointer.json`
3. Restore `next_actions` from `state.json`
4. Confirm lease state
5. Resume integration work

**If Ledger unreachable:**
- Use local spool
- Validate manifest hashes
- Continue in degraded mode
