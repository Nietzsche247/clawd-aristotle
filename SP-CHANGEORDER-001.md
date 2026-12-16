# SP-CHANGEORDER-001 — ChangeOrder v1

**Evidence File:** `C:\North_Star_Projects\ledger\SP-CHANGEORDER-001-EVIDENCE.md`

## 1. Statuses

| Status | Terminal? |
|--------|-----------|
| `draft` | No |
| `proposed` | No |
| `approved` | No |
| `scheduled` | No |
| `in_progress` | No |
| `verified` | No |
| `invoiced` | No |
| `closed` | **Yes** |
| `rejected` | **Yes** |
| `cancelled` | **Yes** |

## 2. Allowed Transitions

| From | To | Required Evidence (role) | Min Pointers | Hash Required? |
|------|----|--------------------------|-------------|----------------|
| `draft` | `proposed` | `scope_summary` | 1 | Recommended |
| `draft` | `rejected` | — | 0 | — |
| `proposed` | `approved` | `approval` | 1 | Recommended |
| `proposed` | `rejected` | — | 0 | — |
| `approved` | `scheduled` | `schedule` | 1 | No |
| `approved` | `cancelled` | — | 0 | — |
| `scheduled` | `in_progress` | — | 0 | — |
| `scheduled` | `cancelled` | — | 0 | — |
| `in_progress` | `verified` | `checklist` OR `photo` | 1 | Recommended |
| `verified` | `invoiced` | `invoice` | 1 | Recommended |
| `invoiced` | `closed` | `receipt` + `closeout` | 2 | **Required** (terminal) |

**Any transition not listed above is FORBIDDEN.** → 400 `TRANSITION_FORBIDDEN`.

All pointers conform to POINTER-CONTRACT-v1.md.

## 3. Idempotency Key Format

```
co-{change_order_id}-{from_status}-{to_status}-{timestamp_epoch_ms}
```

- Key already succeeded → return original result (200). No re-execute.
- Key previously failed → allow retry (consumed only on success).

## 4. Failure Injection

### 4a: Interrupt Mid-Transition (in_progress → verified)
1. Submit valid transition with checklist evidence
2. After event written to store, before projection update → kill process
3. Restart ledger-staging, recovery runs

**Expected:** Recovery detects stale projection, replays event, updates to `verified`. No duplicate events. Projection matches stream.

### 4b: Duplicate Request After Recovery
1. Resubmit same transition with same idempotency key
2. **Expected:** 200 OK, original result. No new event. Projection unchanged.

## 5. Scenario Steps

| Step | Action | Expected |
|------|--------|----------|
| S1 | `POST /change-orders` {project_id, owner, description} | 201. Status=`draft`. Event written. |
| S2 | Transition draft→proposed + scope_summary pointer | 200. Status=`proposed`. |
| S3 | Transition proposed→approved **without** approval evidence | **400 `EVIDENCE_MISSING`.** Status unchanged. |
| S4 | Transition proposed→approved + approval pointer | 200. Status=`approved`. |
| S5 | Transition approved→scheduled + schedule pointer | 200. Status=`scheduled`. |
| S6 | Transition scheduled→in_progress | 200. Status=`in_progress`. |
| S7 | Transition in_progress→verified + checklist pointer. **Kill mid-write.** | Process dies. |
| S8 | Restart. Recovery runs. | Projection rebuilt. verified or in_progress (clean). |
| S9 | Resubmit S7 with same idempotency key. | Idempotent: 200 if verified, normal exec if in_progress. |
| S10 | Transition verified→invoiced + invoice pointer | 200. Status=`invoiced`. |
| S11 | Transition invoiced→closed + receipt + closeout (both sha256) | 200. Status=`closed`. Terminal. |
| S12 | `GET /change-orders/:id` | Projection=`closed`. |
| S13 | `GET /change-orders/:id/events` | Full event stream + evidence pointers. |
| S14 | Transition closed→draft | **400 `TRANSITION_FORBIDDEN`.** |
| S15 | Re-run recovery. | No changes. Idempotent. |

## 6. Acceptance Tests

| ID | What | PASS |
|----|------|------|
| T1 | Happy path draft→closed | All transitions succeed, all events recorded |
| T2 | Missing evidence | 400 + `EVIDENCE_MISSING`, state unchanged |
| T3 | Forbidden transition | 400 + `TRANSITION_FORBIDDEN`, state unchanged |
| T4 | Hash mismatch on terminal | 400 + `HASH_MISMATCH`, `invariant_violation` emitted |
| T5 | Idempotent replay | Same key → same result, no duplicate events |
| T6 | Crash recovery (event committed) | Projection rebuilt, matches stream |
| T7 | Crash recovery (event not committed) | Status=pre-transition, no orphan data |
| T8 | Post-recovery resubmit | Correct regardless of recovery path |
| T9 | Terminal blocks transitions | 400 on any transition from `closed` |
| T10 | Recovery no-op on clean state | Nothing changes |

## 7. Evidence File

Record in `C:\North_Star_Projects\ledger\SP-CHANGEORDER-001-EVIDENCE.md`:
- Request/response for S1–S15
- Blocked transition (S3)
- Forbidden transition (S14)
- Idempotency handling (S9)
- Interruption + recovery (S7, S8)
- Terminal proof with pointers (S11–S13)
- SHA-256 of evidence file, anchored in Ledger
