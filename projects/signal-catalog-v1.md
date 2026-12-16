# Signal Catalog v1 — Canonical Spec

*Source: Aaron Baker + ChatGPT 5.2, 2026-03-02*
*Status: PENDING STEEL MAN REVIEW*

## Purpose
Drift-first amplifier layer.
**Rule:** Amplifiers emit `signal.*` events only. They never mutate truth state.

---

## Global Principles

1. **Ledger is authority.** Signals reference Ledger. They do not override it.
2. **Only S3 signals can block.** S2 and S1 never block by default.
3. **Blocking requires confidence + hysteresis.** No single noisy spike causes paralysis.
4. **Overrides are logged, never silent.**
5. **Signals are append-only.** No mutation of prior signal events.

---

## Severity Classes

| Severity | Meaning | Block Eligible |
|----------|---------|----------------|
| S1 | Informational drift signal | ❌ Never |
| S2 | Integrity risk, ambiguous | ⚠ Review Required |
| S3 | Truth-gate violation | ✅ Yes |

---

## Signal Types v1

### 1. signal.missing_pointers

**Severity:** S3
**Purpose:** Detect narrative claims without Ledger-finalized proof.

**Trigger:**
- Message contains completion language ("delivered", "done", "shipped", "operational", etc.)
- No referenced event_id, handoff_id, or finalized pointer within same session window

**Confidence Computation:**
- +0.4 if completion verb detected
- +0.4 if no pointer references in last N events
- +0.2 if no finalized event within session in last M minutes

**Block threshold:** ≥ 0.85 for 2 consecutive checks.

**Routing:** Ledger + Hub + Supervisor enforcement
**Block Policy:** Block if threshold met twice. Override allowed. Default TTL: 30 minutes.

**Example:**
> "Ledger fix delivered." (No commit URL, no event_id) → S3 signal generated.

---

### 2. signal.authority_drift

**Severity:** S3
**Purpose:** Detect violations of server authority (timestamps, IDs).

**Trigger:**
- Client-supplied identifier accepted as authoritative
- Client-supplied timestamp stored without override
- Multiple ULID generators detected outside Ledger

**Confidence:** Binary detection. Confidence = 1.0 if server mutation detected.

**Routing:** Ledger + Hub (high priority) + Immediate Supervisor block

**Block Policy:**
- Immediate block at ≥ 0.95 (single event)
- Override TTL default: 10 minutes max
- Override requires explicit reason

**This is the "we refuse to regress" invariant.**

---

### 3. signal.semantic_contradiction

**Severity:** S2
**Purpose:** Detect conceptual reversal or inconsistency.

**Trigger:** Embedding centroid of recent finalized states differs sharply from new content AND contains negation markers.

**Confidence:** Cosine similarity < 0.78 + presence of antonym/negation tokens. Scaled 0–1.

**Routing:** Ledger + Hub (review banner)
**Block Policy:** None (advisory only in v1).

---

### 4. signal.vocabulary_shift

**Severity:** S2
**Purpose:** Detect terminology drift (e.g., `Z:\` resurfaces after `shared_root` migration).

**Trigger:** New high-frequency tokens without mapping to existing canonical term set.

**Confidence:** Frequency delta over rolling window.

**Routing:** Ledger + Hub
**Block Policy:** None.

---

### 5. signal.orphan_topic

**Severity:** S1
**Purpose:** Detect topics growing without Ledger linkage.

**Trigger:** InfraNodus cluster growth with no associated finalized events.

**Confidence:** Cluster size + absence of event linkage.

**Routing:** Ledger + Hub
**Block Policy:** None.

---

## Compliance Escalation Rules

### Blocking Logic

```
A block occurs when:
  severity == S3 AND (
    confidence >= 0.85 for 2 consecutive checks
    OR
    confidence >= 0.95 single event
  )
```

Block emits: `compliance.block`

Block remains until:
- Signal confidence < 0.60 for N minutes, OR
- Corrective event observed, OR
- Manual override used

### Override Policy

| Signal | Default TTL | Override Allowed |
|--------|-------------|-----------------|
| missing_pointers | 30 min | Yes |
| authority_drift | 10 min | Yes (logged heavily) |

Override logs: `compliance.override.used`
Fields: who, why, signal_event_id, expires_at_utc

---

## Phase A Scope Control

Phase A implements only:
- `missing_pointers`
- `authority_drift`
- `semantic_contradiction` (advisory)
- `vocabulary_shift` (advisory)

No ML experimentation. No reinforcement learning. No dynamic threshold tuning.
Researcher documents threshold rationale.
False positive rate observed for 2 weeks before expanding block set.

---

## Steel Man Review Points

He should explicitly answer:
1. Are the S3 signals correctly chosen?
2. Is any S2 signal dangerous enough to promote?
3. Are override TTLs too lenient or too strict?
4. Does any signal create hidden coupling to Ledger mutation?

His veto applies only to:
- S3 membership
- Override TTL policy
- Block thresholds

---

## Cultural Guardrail

**The system blocks only when truth contracts are violated — not when ideas are messy.**

If the system ever blocks creative exploration without a Ledger contract breach, that is a design failure.

---

## Strategic Assessment

This design:
- Enforces invariants
- Prevents silent regression
- Keeps amplifiers advisory-first
- Preserves human agency
- Creates an audit trail

And crucially: **It prevents "self-healing" from becoming "self-erasing."**

*We are designing the immune system of cognitive infrastructure. Strict about pathogens, not about imagination.*
