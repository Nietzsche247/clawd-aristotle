# Omni Technical-Basis Handoff

Use this when technical pool-system knowledge must feed an Omni estimate, renovation Simple Set, calc, or workbook rollout.

## Authority boundary

This skill owns technical discovery, system interfaces, measurement requirements, construction sequence, hold points, failure modes, and verification triggers. It does not own Omni products, atoms, costs/prices, stock IDs, Simple Set IDs/anatomy/numbers/membership, ProDBX intake fields or IDs, calc IDs, formula grammar, workbook rows, leases, transitions, checkpoints, or import approval.

Label every claim `[BOOK]`, `[PACK]`, `[OMNI]`, `[CURRENT]`, or `[PROJECT]` when the source class affects reuse. Project facts and one-off owner guidance must not become Omni standards without explicit promotion.

## Required `technical_basis` return object

```json
{
  "status": "READY",
  "source_skill": "phta-build-pool-systems",
  "guardrail_envelope": {
    "run_id": "RUN-...",
    "checkpoint_id": "CP-...",
    "delivery_state": "DISCOVERED",
    "canonical_workbook_id": null,
    "canonical_workbook_fingerprint": null,
    "decision_refs": [],
    "blocker_refs": [],
    "next_owner": "omni-job-scope-translator",
    "source_packet_refs": [],
    "spec_refs": []
  },
  "basis_refs": ["source or page IDs"],
  "required_measurements": [
    {"name": "measurement", "unit": "unit", "reason": "scope/calculation affected", "status": "KNOWN_OR_VERIFY"}
  ],
  "interface_decisions": [
    {"id": "TECH-001", "decision": "technical boundary", "provenance": "[PROJECT]", "affected_scope_refs": [], "status": "READY_OR_BLOCKED"}
  ],
  "hold_points": [
    {"name": "post-demolition condition review", "release_evidence": "documented condition and approved repair path", "owner": "qualified owner"}
  ],
  "verification_triggers": [
    {"topic": "trigger", "needed_output": "specific approval/test/design", "owner": "AHJ/engineer/trade/manufacturer"}
  ],
  "notes": ""
}
```

Allowed `status`: `NOT_REQUIRED`, `REQUESTED`, `PARTIAL`, `READY`, `BLOCKED`. The `guardrail_envelope` is required for governed Omni work and must be preserved unchanged. `READY` means the technical basis is ready for Estimator reconciliation; it is not a production-state transition.

## Renovation rules

- Separate existing retain/remove/repair/new replacement/unknown concealed conditions.
- Split demolition, substrate/structural preparation, installation, protection/reinstall, testing, restoration, and conditional replacement when triggers or owners differ.
- Express mutually exclusive construction methods as alternatives, not additive scope.
- Preserve contained-count relationships so components are not counted twice.
- Name the post-demolition or post-chipout hold point before hidden-condition work is priced as final.
- Give the estimator measurement requirements and technical boundaries, not pricebook members or formulas.

## Routing

- `omni-guardrail-layer`: preserve run identity, state history, blockers, and release gates.
- `omni-job-scope-translator`: reconcile the technical basis into WBS, risk, variants, quantities, and learning records.
- `omni-simple-set-builder`: translate owner-verified scope into set anatomy and member intent.
- `omni-calc-engineer`: create exact intake-to-quantity formulas only after measurements and logic are approved.
- `omni-prodbx-workbook`: write validated objects through the guarded workbook process.
