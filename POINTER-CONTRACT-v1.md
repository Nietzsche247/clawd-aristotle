# POINTER-CONTRACT-v1

## 1. ArtifactPointer Schema

```json
{
  "pointer_id": "string (UUIDv4, required)",
  "kind": "file | url | ledger_event",
  "role": "approval | schedule | photo | checklist | invoice | receipt | scope_summary | closeout",
  "uri": "string (required — file path, URL, or ledger event_id)",
  "sha256": "string (hex, 64 chars — required for terminal transitions, recommended for all)",
  "version": "integer (required if mutable, starts at 1)",
  "immutable": "boolean (default: false)",
  "created_at": "ISO-8601 timestamp",
  "created_by": "string (agent or user identifier)",
  "metadata": "object (optional, free-form)"
}
```

## 2. Required Fields by Kind

| Field | `file` | `url` | `ledger_event` |
|-------|--------|-------|-----------------|
| `pointer_id` | ✅ required | ✅ required | ✅ required |
| `kind` | ✅ required | ✅ required | ✅ required |
| `role` | ✅ required | ✅ required | ✅ required |
| `uri` | ✅ file path (absolute) | ✅ https URL | ✅ ledger event_id |
| `sha256` | ✅ required | ⚠️ recommended | ✅ required (hash of event payload) |
| `version` | ✅ if mutable | ✅ if mutable | ❌ (events are immutable) |
| `immutable` | must declare | must declare | always `true` |
| `created_at` | ✅ required | ✅ required | ✅ required |
| `created_by` | ✅ required | ✅ required | ✅ required |

## 3. Evidence Roles

| Role | Description | Typical Kind |
|------|-------------|--------------|
| `approval` | Sign-off from authorized party | `file` or `ledger_event` |
| `schedule` | Date/time commitment for execution | `ledger_event` or `file` |
| `photo` | Visual proof of work or condition | `file` |
| `checklist` | Completed checklist with item statuses | `file` or `ledger_event` |
| `invoice` | Billing document | `file` |
| `receipt` | Payment confirmation | `file` or `url` |
| `scope_summary` | Description of what changed and why | `file` or `ledger_event` |
| `closeout` | Final completion attestation | `ledger_event` |

## 4. Blocking Rules

### Rule 1: Terminal Transitions Require Hash
Transition to a terminal state MUST include pointers with `sha256` present and verified. Missing hash → reject with `EVIDENCE_HASH_MISSING`.

### Rule 2: Mutable Artifacts Require Version
If `immutable: false`, `version` is required. Missing → reject with `MUTABLE_VERSION_MISSING`.

### Rule 3: Hash Mismatch Blocks Transition
System MUST verify `sha256` against artifact at `uri`. Mismatch → block transition, emit `invariant_violation` event with `violation_type: "hash_mismatch"`, expected/actual hashes, and `pointer_id`.

### Rule 4: Pointer Uniqueness
No duplicate `pointer_id` within a single transition request. Duplicates → reject with `DUPLICATE_POINTER_ID`.

### Rule 5: Role Relevance (v1: warn only)
Invalid roles for a transition produce a warning but do NOT block in v1.

## 5. Validation Order

1. Schema check — required fields present for declared `kind`
2. Hash check — if `sha256` provided, verify against artifact at `uri`
3. Version check — if `immutable: false`, `version` must be present and ≥ 1
4. Uniqueness check — no duplicate `pointer_id`
5. Terminal gate — if target is terminal, `sha256` MUST be present on all pointers

Any failure blocks the transition and returns a structured error.
