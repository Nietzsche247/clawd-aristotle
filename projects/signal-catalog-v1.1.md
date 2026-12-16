# Signal Catalog v1.1 — Post–Steel Man Review

*Source: Aaron Baker + ChatGPT 5.2 + Steel Man review, 2026-03-02*
*Status: ✅ ACCEPTED by Aaron 2026-03-02 22:11 MST — enforcement layer finalized*

## Changes from v1
- `missing_pointers` split into `contract_claim_without_proof` (S3) + `chat_hygiene_pointer_missing` (S2)
- `authority_drift` override: no override in prod (Aristotle + Steel Man recommendation)
- Added: `invalid_pointer_reference` (S3)
- Added: `ledger_unreachable` (S2)
- Added: `override_abuse` (S2 → S3 escalation)
- Removed: all timing-based blocking, cosine-based blocking, consecutive-check logic, session-window heuristics
- All S3 blocks are now binary (confidence=1.0). No probabilistic blocking in v1.
- Replay identity key: `(conversation_id, message_id, ledger_tip_hash)`
- Signal emission is idempotent on that key

## Global Principles
1. Ledger is authority. Signals reference it, never override it.
2. Only S3 signals can block. S2/S1 never block by default.
3. S3 blocking is binary (confidence=1.0). No probabilistic enforcement in v1.
4. Overrides are logged, never silent. authority_drift has NO override in prod.
5. Signals are append-only.

## Signal Types

### S3 (Block-Eligible)

| Signal | Trigger | Confidence | Override |
|--------|---------|------------|---------|
| `authority_drift` | Client ID/timestamp accepted as authoritative, ULID generated outside Ledger | 1.0 (binary) | **None in prod**. Non-prod: ≤60s break-glass, 2-person, logged as compliance.break_glass |
| `authority_malfunction` | Ledger emits malformed ULIDs, event_id generation returns null/invalid, invariant self-test fails | 1.0 (binary) | **None in prod**. Same response: fix code. |
| `contract_claim_without_proof` | Text asserts completion of Ledger-contractual artifact AND referenced pointer is missing or invalid in Ledger | 1.0 (binary) | 5–10min, reason must include expected pointer. **Only when Ledger reachable.** |
| `invalid_pointer_reference` | event_id/handoff_id referenced but does not exist in Ledger or is not finalized | 1.0 (binary) | 5–10min. **Only when Ledger reachable.** |

### S2 (Advisory / Review Required)

| Signal | Trigger | Notes |
|--------|---------|-------|
| `chat_hygiene_pointer_missing` | Completion language without pointers in casual chat | Advisory only |
| `semantic_contradiction` | Embedding centroid divergence + negation markers | Advisory until false positive rate known |
| `vocabulary_shift` | New high-frequency tokens without canonical mapping | Advisory only |
| `ledger_unreachable` | Ledger API unavailable | Suppresses S3 pointer-based blocks, enters degraded mode |
| `override_abuse` | Override frequency > 3/hour/session | Escalates to S3 on sustained pattern |

### S1 (Informational)

| Signal | Trigger |
|--------|---------|
| `orphan_topic` | InfraNodus cluster growth without Ledger event linkage |

## Blocking Condition (v1)
```
confidence == 1.0 (binary, objective, ledger-verifiable)
```
No probabilistic blocking. If it's not objective and binary, it does not block.

## Hysteresis (State-Based, Not Time-Based)
Block remains until:
- Corrective Ledger event observed, OR
- Override used (where allowed)

No "M minutes" logic. No "consecutive checks" logic.

## Replay Identity
Stable evaluation key: `(conversation_id, message_id, ledger_tip_hash)`
Signal emission is idempotent on that key.

## Routing

| Severity | Hub | Ledger | Supervisor |
|----------|-----|--------|------------|
| S1 | ✅ | ✅ | — |
| S2 | ✅ | ✅ | Review required |
| S3 | ✅ | ✅ | Block |

## Enforcement Precedence
1. **Authority blocks always win** (even in degraded mode)
2. `ledger_unreachable` suppresses only pointer-resolution-based blocks (`contract_claim_without_proof`, `invalid_pointer_reference`)
3. `ledger_unreachable` does NOT suppress `authority_drift` or `authority_malfunction`
4. Everything else is advisory

## Phase A Implementation Scope
1. `authority_drift` (S3) — binary detector
2. `authority_malfunction` (S3) — Ledger self-test
3. `contract_claim_without_proof` (S3) — binary resolution + claim classifier
4. `invalid_pointer_reference` (S3) — binary Ledger resolution
5. `ledger_unreachable` (S2) — health/connectivity check
6. `override_abuse` (S2 escalation)

Delay `semantic_contradiction` from enforcement until false positive rate observed (2+ weeks).

## Cultural Guardrail
The system blocks only when an objective Ledger contract violation occurs.
Not when language is sloppy, embeddings disagree, terminology shifts, or finalization is delayed.

If it ever blocks creative exploration without a Ledger contract breach, that is a design failure.

## Steel Man Veto Rights (Standing)
- S3 membership changes
- Override TTL policy changes
- Block threshold changes
