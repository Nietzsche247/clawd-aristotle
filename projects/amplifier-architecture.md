# Amplifier Architecture — Drift-First Design

*Source: Aaron + ChatGPT 5.2 strategic session, 2026-03-02*
*Received by Aristotle, recorded as architectural directive*

## Core Principle
**Design amplifiers as sensors first. Drift signals must be ledger-grounded and non-authoritative.**

## Priority Order
1. Detect drift early (stop expensive mistakes)
2. Provide strategic foresight (better bets)
3. Improve agent performance (speed/throughput)

Amplifiers are sensors and early-warning systems first, NOT productivity boosters.

## Operating Rule (Non-Negotiable)
Amplifiers can only produce events of type: `signal.*`
- `signal.contradiction`
- `signal.missing_pointers`
- `signal.vocabulary_shift`
- `signal.orphan_topic`
- `signal.cluster_split`
- `signal.compaction_bruising`
- `signal.invariant_touch`
- `signal.risk_hotspot`
- `signal.dependency_hazard`

They must NEVER emit:
- `handoff.finalized`
- `lease.*`
- Any state-transition events

Truth stays deterministic. Signals are advisory.

## Layer Design

### Layer 1: mem0 — Drift Sensor (Phase A)
Role: Semantic checksum, not semantic memory.
Ingests: Ledger-finalized items only (events + pointer JSON + diary excerpts)
Computes:
- Topic fingerprint (embedding centroid over last N finalized handoffs)
- Policy fingerprint (embeddings over invariants + definitions of done)
- Active-work fingerprint (embeddings over "next actions" fields)

Drift alerts:
- **Semantic contradiction**: new handoff conflicts with prior accepted decisions (high cosine distance)
- **Missing pointers**: narrative-without-proof ("delivered/done" without event_ids)
- **Vocabulary shift**: new term introduced without mapping

Output format:
```json
{
  "event_type": "signal.semantic_contradiction",
  "confidence": 0.78,
  "sources": ["event_id_1", "event_id_2", "diary_ref"],
  "suggested_action": "Require new diary decision entry OR revert claim"
}
```

### Layer 2: InfraNodus — Structural Drift Radar (Phase B)
Role: Graph-based structural anomaly detection.
Ingests: Finalized pointer JSON summaries, DIARY/MEMORY entries, compliance events.
NOT raw chat logs.

Drift alerts:
- **Vocabulary split**: two clusters using different names for same concept
- **Orphan topics**: nodes growing with no links to Ledger-finalized events
- **Compaction bruising**: sudden loss of previously central nodes

### Layer 3: GitNexus — Strategic Foresight (Phase C)
Role: Code-level risk anticipation.
Links: commits → event_ids

Foresight alerts:
- **Invariant touch**: commits modifying lease/WAL/finalize/healthfacts paths
- **Risk hot spots**: frequent changes in same module without test additions
- **Dependency hazard**: native bindings creeping back in

## Implementation Sequence
- **Phase A**: mem0 Drift Signals MVP (3 signal types: contradiction, missing pointers, vocabulary shift)
- **Phase B**: InfraNodus radar (graph ingest pipeline, structural alerts)
- **Phase C**: GitNexus foresight (commit→event linking, invariant touch alerts)

Only after A/B/C are stable → optimize agent performance.

## Signal → Block Policy (Aaron directive 2026-03-02)

### Severity Classes
| Class | Meaning | Can Block? |
|-------|---------|------------|
| S1 | Cosmetic / informational | Never |
| S2 | Integrity risk (could lead to bad decisions) | No — "review required" only |
| S3 | Truth-gate violation (breaks Truth Stack contract) | Yes, at high confidence |

### Signal → Severity Mapping
| Signal | Severity |
|--------|----------|
| `signal.missing_pointers` | S3 |
| `signal.authority_drift` | S3 |
| `signal.semantic_contradiction` | S2 |
| `signal.vocabulary_shift` | S2 |
| `signal.orphan_topic` | S1/S2 (scale-dependent) |

### Confidence Thresholds + Hysteresis
**S3 block triggers:**
- confidence ≥ 0.85 for two consecutive checks, OR
- confidence ≥ 0.95 on single check (emergency)

**S2:** never hard-block. Trigger "review required" banner + require explicit ack in Comms Hub (recorded as event).

**S1:** log + display only.

**Anti-flap:** Once blocked, require confidence < 0.60 for 10min before auto-unblock. OR unblock immediately on fix event (pointer posted, ledger finalized).

### Routing Rules
| Severity | Comms Hub | Ledger | Supervisor Enforcement |
|----------|-----------|--------|----------------------|
| S1 | ✅ | ✅ | — |
| S2 | ✅ | ✅ | "Review required" (no block) |
| S3 | ✅ | ✅ | Possible block |

### Override Policy
- `/override` action in Comms Hub
- Requires reason string
- Logs `compliance.override.used` event
- Sets temporary exemption TTL (default 30min)
- Preserves agency, maintains audit integrity

### Cultural Posture (Default)
- Block only S3 signals
- S2 → review required, not blocks
- **Steel Man gets veto rights on expanding the block list**

### Event Schemas (v1)

**signal.* payload:**
```json
{
  "schema": "signal.v1",
  "signal_type": "signal.missing_pointers",
  "severity": "S3",
  "confidence": 0.92,
  "detector": { "name": "mem0-drift-sensor", "version": "0.1.0" },
  "subject": {
    "session_id": "agent:aristotle:main",
    "agent_id": "aristotle",
    "handoff_id": "hof-...",
    "event_id": "01KJ..."
  },
  "evidence": [
    { "kind": "ledger_event", "ref": "01KJ..." },
    { "kind": "artifact", "ref": "shared_root:\\...\\pointer.json" },
    { "kind": "obsidian", "ref": "DIARY.md#2026-03-02" }
  ],
  "recommended_action": {
    "action": "require_pointer_block",
    "why": "Narrative deliverable without ledger-finalized pointers"
  },
  "first_seen_at_utc": "...",
  "last_seen_at_utc": "...",
  "occurrences": 2
}
```

**compliance.block payload:**
```json
{
  "schema": "compliance.v1",
  "action": "block",
  "reason": "S3 signal threshold met",
  "signal_event_id": "01KJ...",
  "scope": { "session_id": "agent:aristotle:main" },
  "expires_at_utc": "...",
  "override_allowed": true
}
```

### Researcher Constraints (Phase A)
- Fingerprint = centroid embedding of last N finalized state summaries
- Distance = cosine
- Contradiction threshold: similarity < 0.78 + negation/antonym markers
- Vocabulary shift: new high-frequency tokens without mapping event
- First release: purely advisory for S2 signals until false positive rates observed

## Alignment with Steel Man's Questions (Signal Fire 2026-03-02)
- "Self-healing vs self-erasing?" → Amplifiers never mutate truth. Signals only.
- "Invariants we refuse to violate under ops pressure?" → State-transition events are deterministic-only.
- "What happens under partial partitions?" → Drift sensor must degrade gracefully (same pattern as reconciler).
