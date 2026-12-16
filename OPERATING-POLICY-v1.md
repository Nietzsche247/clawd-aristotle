# OPERATING-POLICY-v1 — NorthStar Law

## 1. Core Is Authoritative
The Ledger on the Core node is the single source of truth. No client, overlay, or agent may contradict it. If Ledger says X and anything else says Y, Ledger wins.

## 2. No Pointer, No Done
Task completion is invalid unless a Ledger event is written and returns an event_id/pointer. "I did it" without a pointer is noise.

## 3. Recovery Before Work
After any reset, compaction, or restart: run recovery/bootstrap before accepting work. No exceptions. Stale context kills trust faster than downtime.

## 4. Terminal Transitions Require Core-Verifiable Evidence
Any transition to a terminal state (closed, rejected, cancelled) MUST include evidence pointers that Core can verify (hash check passes). If Core cannot read/hash the artifact, the transition is blocked. Error: ARTIFACT_NOT_CORE_VERIFIABLE.

## 5. Overlays Are Advisory Only
InfraNodus, GitNexus, and any future graph/analysis layer are derived, not authoritative. They surface patterns. They do not finalize truth. Overlay outputs must be labeled as derived/advisory.

## 6. Ambiguity Must Be Recorded
If something is unclear — a missing contract, an undefined transition, an unresolvable conflict — record it as a Ledger event (status_update or signal) and escalate. Do not silently guess.

## 7. Clients Never Become Sovereign
Client nodes read from and write to Core. They do not run local Ledgers. They do not fork state. They do not hold authoritative copies. One truth, one Core.

## 8. Governed Writes Only
All state changes go through Core's validated endpoints. No direct database writes. No backdoor mutations. Schema v1.1 enforcement is non-negotiable: decision_rationale, context_capsule, and goal_pointer are required fields.
