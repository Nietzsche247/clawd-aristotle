# NS-INFRA Track B — Environment Authority / Publication Model

**Prepared by:** Aristotle
**Date:** 2026-03-19
**Status:** DIAGNOSIS (no patches)
**Confidence:** HIGH on diagnosis, MEDIUM on recommended path (needs Aaron's intent confirmation)

---

## 1. DIAGNOSIS

### The Core Problem
There are two Ledger instances running from the **same codebase** (`C:\North_Star_Projects\ledger\server.js`) with different databases, different ports, and **different roles that were never formally defined**. The Hub (port 3001) talks to BOTH — but for different purposes, creating a split-brain authority model.

### What 3002 Actually Is (Ledger "Production")
- **Port:** 3002
- **DB:** `ledger.db` (598KB, 75 events)
- **Resources registered:** 13 active (full registry: OmniCalc project, Supabase DB, InfraNodus, backup cron, etc.)
- **Hub relationship:** Dashboard fetches `GET http://localhost:3002/summary` for the agent resource cards
- **Who writes to it:** Agents register resources here via `/register`. Daedalus built it originally.
- **Role in practice:** **Resource registry** — tracks what tools/services/files exist and who owns them

### What 3003 Actually Is (Ledger "Staging")  
- **Port:** 3003
- **DB:** `ledger-staging.db` (7.3MB, 617 events — 8x more events, 12x bigger DB)
- **Resources registered:** 1 (just `ledger_service` pointing at itself)
- **Hub relationship:** ALL governance proxy routes go here — `/api/system-status`, `/api/recovery/bootstrap`, `/api/recovery/bootcapsule`, `/api/related-context`, `/api/embedding-metrics`, `/api/current-goal`
- **Who writes to it:** Background subsystems — context-recall, decision-replay, reconciler, infranodus-ingest, stale lease cleaner, change orders
- **Role in practice:** **Governance engine** — handles events, signals, recovery, goal tracking, change orders, the NorthStar OS brain
- **Extra features enabled:** Ollama embeddings (kill-switchable), context recall, decision replay

### The Split
| Dimension | 3002 (Prod) | 3003 (Staging) |
|-----------|-------------|----------------|
| Resource registry | ✅ 13 active resources | ❌ 1 resource |
| Event stream | 75 events (sparse) | 617 events (dense, active) |
| Governance (signals, recall, replay) | ❌ Not proxied | ✅ All governance routes |
| System status (goal check, drift) | ❌ | ✅ Via Hub proxy |
| DB size | 598KB | 7.3MB |
| Embeddings | Not configured | Kill-switched off (available) |
| Recovery/bootstrap | Returns data (75 events) | Returns data (617 events) |
| NorthStar dashboard | ✅ Feeds resource cards | ✅ Feeds governance panel |

---

## 2. CURRENT AUTHORITY MODEL

**De facto authority is SPLIT:**

```
Hub (3001)
├── Agent resource cards → 3002 /summary
├── Registry proxy /api/registry/* → 3002
├── System status → 3003 /api/system-status
├── Recovery bootstrap → 3003 /recovery/bootstrap  
├── Boot capsule → 3003 /api/recovery/bootcapsule
├── Context search → 3003 /api/related-context
├── Embedding metrics → 3003 /api/embedding-metrics
├── Goal tracking → 3003 /api/current-goal
└── Ledger-event webhook → 3003 (assumed, given governance lives there)
```

**What this means:**
- If you ask "what resources exist?" → 3002 answers (13 resources)
- If you ask "what's happening?" → 3003 answers (617 events, signals, goals)
- If you ask "is the system healthy?" → 3003 answers
- If you ask "where is OmniCalculator?" → 3002 answers
- **Neither knows about the other's data**

---

## 3. IS THE DIVERGENCE INTENTIONAL, TOLERATED, OR DEFECTIVE?

**Verdict: It started as intentional separation (prod vs staging), evolved into accidental role-splitting, and is now defective.**

**Evidence:**
1. The `ecosystem.config.js` calls them "ledger" and "ledger-staging" — the original intent was a staging/prod pair running the same role at different maturity levels
2. But the Hub hardcoded 3002 for resources and 3003 for governance — making them **complementary halves** rather than promotion stages
3. The staging DB has 8x the activity because all the interesting governance work (signals, recalls, change orders) was wired to 3003
4. The prod DB (3002) has 13 registered resources but only 75 events — it's mostly a static registry
5. Goal check is overdue by 301 events on 3003 — nobody is maintaining the governance cadence
6. The "staging" label is a lie — 3003 IS the canonical governance instance. It's not waiting for promotion. It's running the show.

---

## 4. PUBLICATION/PROMOTION LAW OPTIONS

### Option A: Merge Into One (Simplify)
- Kill 3002. Migrate its 13 resource registrations into 3003's DB. Run one Ledger on port 3002 (or 3003, doesn't matter).
- Hub points everything at one port.
- **Pro:** Single source of truth. No split brain. Simplest mental model.
- **Con:** Loses the safety of a staging environment. Future schema changes hit production directly.
- **Risk:** Low — the "staging" instance is already the real authority.

### Option B: Formalize the Split (Intentional Dual-Role)
- 3002 = **Registry** (resource registration, what exists, who owns it)
- 3003 = **Governance Engine** (events, signals, recovery, goals, change orders)
- Formally document the boundary. Hub already routes this way — make it law.
- **Pro:** Separation of concerns is clean. Registry is stable/static; governance is active/evolving.
- **Con:** Two databases to maintain, back up, and reason about. Agents must know which port to hit for what. "Single source of truth" becomes "two sources of truth for different questions."
- **Risk:** Medium — the split is already working, but formalization prevents further drift.

### Option C: Promotion Pipeline (True Staging → Production)
- 3003 stays as staging. When features/schemas are proven, promote to 3002.
- Requires: promotion script, schema migration tooling, event replay or selective sync.
- **Pro:** Matches the original naming intent. Safe for schema experiments.
- **Con:** Heavy engineering for a team of this size. The "staging" instance already runs governance in production. Promotion would mean downtime or dual-write complexity.
- **Risk:** High — overengineered for current needs.

### Option D: Merge + Shadow (Recommended)
- Merge into one canonical Ledger (port 3003's DB, promoted to port 3002).
- Add a **read-only shadow** on the old port for backward compatibility during transition.
- Shadow serves the same data, accepts no writes, gets killed after 2 weeks of zero traffic.
- **Pro:** Single truth, graceful migration, no breaking change for anything pointing at 3002.
- **Con:** Temporary complexity during transition.
- **Risk:** Low.

---

## 5. THE RULE: "No Canonical Publication Proof, No PASS"

### Current State
There is no publication-state law. Artifacts (governed packets, fix briefs, validation reports) live in:
- Bridge inbox messages (YAML files)
- Z:\ drive (SMB share)
- Google Drive
- Agent workspace files
- Nowhere canonically

The Ledger tracks **events** (what happened) and **resources** (what exists), but has no concept of **artifact publication state** — a document moving from draft → reviewed → canonical → superseded.

### Proposed Publication Law

```
PUBLICATION-STATE LAW v1

1. ARTIFACT LIFECYCLE: draft → submitted → reviewed → canonical → superseded
2. Only CANONICAL artifacts are citable in governance decisions
3. Every artifact MUST have:
   - A Ledger event recording its publication (event_type: artifact.published)
   - A canonical_path (where it lives — exactly one location)
   - A publisher (who published) and reviewer (who approved)
4. "No canonical publication proof, no PASS" means:
   - A Track cannot close without Ledger events proving each deliverable was published
   - A defect cannot close without a Ledger event linking fix → validation → closure
   - A gate cannot pass without artifact pointers in the Ledger
5. The Ledger IS the publication registry. Not the file system. Not the bridge.
   Files are storage. The Ledger is truth about what's real.
```

---

## 6. RECOMMENDED PATH

1. **Option D (Merge + Shadow)** — One canonical Ledger. Migrate 3002's 13 resources into 3003's DB. Promote 3003 to primary (port 3002). Shadow on 3003 temporarily.

2. **Formalize publication-state law** — Add `artifact.published` event type to the Ledger schema. Every governed deliverable gets a publication event before it counts.

3. **Fix the goal check** — 301 events overdue. Run a goal check immediately after merge.

4. **Update Hub routing** — Point everything at the single Ledger port. Remove dual-routing code.

5. **Update env registry** — Single ledger entry, not two.

---

## 7. CONFIDENCE LEVELS

| Assessment | Confidence |
|------------|------------|
| 3002 and 3003 serve different roles (not staging/prod) | **HIGH** — data proves it |
| The split is defective, not intentional | **HIGH** — naming doesn't match behavior |
| Merge is lower risk than maintaining the split | **HIGH** — 3003 already runs governance |
| Option D (merge + shadow) is best path | **MEDIUM** — depends on whether Aaron sees value in keeping separation of concerns (Option B) |
| Publication-state law is needed | **HIGH** — without it, "no proof no PASS" has no enforcement mechanism |
| Goal check must happen immediately | **HIGH** — 301 events overdue is a governance gap |

---

## DECISION NEEDED FROM AARON

1. **Merge or formalize the split?** (Option A/D vs Option B) — This is a philosophical call about whether "single source of truth" means one database or one system with well-defined boundaries.

2. **Publication law scope** — Does "no canonical publication proof, no PASS" apply retroactively to Track A closure, or only going forward from Track B?

3. **Goal check authorization** — Can I run the overdue goal check now, or does it wait for the Ledger merge?
