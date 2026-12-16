# CROSS-NODE-ARTIFACT-HANDLING-v1

**Version:** 1.1  
**Date:** 2026-03-07  
**Author:** daedalus (subagent)  
**Status:** RATIFIED — verified by test suite  
**Implements:** POINTER-CONTRACT-v1 §4, §5 cross-node extension  
**Amended:** Added /ingest endpoint (INGEST-v1); updated terminal transition rule to prefer Core-ingested artifacts.

---

## Summary

Evidence pointers with `kind: "file"` reference local file system paths. When a client node submits a file pointer, Core attempts to hash-verify the artifact. If the file exists only on the client node, the hash verification will fail with ENOENT. This contract defines the precise rules for how Core handles that case.

---

## The Rule

### Non-Terminal Transitions
- Client-local file pointers are **allowed**.
- `sha256` is **optional**.
- If `sha256` is provided but the file is not readable on Core (ENOENT, EPERM, EACCES, EISDIR): **ALLOW** the transition.
- Set `hash_verified: false`, `hash_skipped: "file_not_accessible"` in the evidence result.
- Log a warning: `[evidence] Non-terminal transition: file not accessible on Core for pointer <id> (<uri>). hash_skipped=file_not_accessible`.
- **Note:** Client-local pointers work fine for non-terminal transitions. No upload needed.

### Terminal Transitions
- Core **MUST** be able to verify the artifact.
- `sha256` is **required** on all pointers (enforced by `terminalHashGate`).
- If the file cannot be read on Core (ENOENT, EPERM, EACCES, EISDIR): **BLOCK** the transition.
- Return error code: `ARTIFACT_NOT_CORE_VERIFIABLE`.
- Message: `"Terminal transition requires Core-verifiable evidence. File at <uri> is not accessible from Core."`
- Log an `invariant_violation` event with `violation_type: 'artifact_not_core_verifiable'`.
- **PREFERRED PATTERN (v1.1):** For terminal transitions, client nodes SHOULD use `POST /ingest` to upload artifacts to Core before submitting the transition. The `/ingest` endpoint returns a ready-to-use pointer with a Core-local `uri` and computed `sha256`. See [Artifact Ingest Endpoint](#artifact-ingest-endpoint-ingest-v1) below.

### Hash Mismatch (Readable File, Wrong Hash)
- If the file IS readable but the computed hash does not match `sha256`: **BLOCK** the transition.
- Return error code: `HASH_MISMATCH`.
- This applies to both terminal and non-terminal transitions.
- Log an `invariant_violation` event with `violation_type: 'hash_mismatch'`.

---

## What Is Core-Verifiable?

An artifact is **Core-verifiable** if and only if:
1. The file exists and is readable at the specified `uri` path **on the Core node's file system**.
2. Core can compute its SHA-256 hash without error.
3. The computed hash matches the `sha256` field on the pointer.

For `kind: "url"`: Core fetches the URL and hashes the response body. URL artifacts are always Core-verifiable assuming network access.

For `kind: "ledger_event"`: Core reads the event from its own SQLite DB. Always Core-verifiable.

For `kind: "file"`: Core reads the path directly from the OS. Only Core-verifiable if the file is on a path accessible to the Core process (local disk or a mounted share).

---

## Error Codes

| Code | HTTP Status | Meaning |
|------|------------|---------|
| `ARTIFACT_NOT_CORE_VERIFIABLE` | 400 | Terminal transition with a file that Core cannot read. File access error (ENOENT, EPERM, etc.). |
| `HASH_MISMATCH` | 400 | File is readable but computed hash does not match declared `sha256`. |
| `EVIDENCE_HASH_MISSING` | 400 | Terminal transition missing `sha256` on one or more pointers (pre-hash gate). |
| `EVIDENCE_MISSING` | 400 | Required evidence pointers not provided (count or role). |
| `SCHEMA_INVALID` | 400 | Pointer fails structural schema validation. |
| `DUPLICATE_POINTER_ID` | 400 | Same `pointer_id` submitted more than once. |
| `MUTABLE_VERSION_MISSING` | 400 | Mutable pointer (immutable != true) missing `version` field. |

---

## Implementation Details

### File: `domains/change_order/evidence.js`

The key logic lives in `validateEvidence()` in the hash verification section:

```javascript
try {
  actualHash = await computeHash(pointer, db);
} catch (hashErr) {
  const isFileAccessError = pointer.kind === 'file' &&
    (hashErr.code === 'ENOENT' || hashErr.code === 'EPERM' ||
     hashErr.code === 'EACCES' || hashErr.code === 'EISDIR' ||
     (hashErr.message && hashErr.message.includes('no such file')));

  if (isFileAccessError && !toTerminal) {
    // NON-TERMINAL: allow, mark as hash_skipped
    results.push({ pointer_id, hash_verified: false, hash_skipped: 'file_not_accessible' });
    continue;
  }

  if (isFileAccessError && toTerminal) {
    // TERMINAL: block with ARTIFACT_NOT_CORE_VERIFIABLE
    return { ok: false, code: 'ARTIFACT_NOT_CORE_VERIFIABLE', ... };
  }

  // Other errors: treat as hash mismatch
  return { ok: false, code: 'HASH_MISMATCH', ... };
}
```

The `validateEvidence(pointers, requirements, toTerminal, db, logInvariantViolation)` function already receives `toTerminal` from the service layer, where it is computed as `isTerminal(toStatus)`.

### Terminal States
Terminal states in the ChangeOrder domain are: `closed`, `rejected`, `cancelled`.

---

## Verification — Test Results

**Test run:** 2026-03-06  
**Server:** ledger-staging on port 3003  
**All tests: 3/3 PASS**

---

### T1 — Non-terminal with inaccessible file pointer

**Scenario:** Create a change order. Attempt `draft → proposed` with `kind: "file"`, `uri: "C:\nonexistent\scope.txt"`, no `sha256`.  
**Expected:** 200 OK  

**Result:** ✅ **PASS**  
```json
{
  "status": "transitioned",
  "from_status": "draft",
  "to_status": "proposed"
}
```
HTTP 200 — transition allowed. The file-not-accessible warning is logged to console; `hash_skipped: "file_not_accessible"` is set in the internal evidence result (not surfaced in the HTTP response body, stored in the transition event payload).

---

### T2 — Terminal with inaccessible file pointer

**Scenario:** Advance a CO to `invoiced` via full state machine path. Attempt `invoiced → closed` with `kind: "file"`, `uri: "C:\nonexistent\receipt.txt"`, `sha256: "aaa...aaa"` (fake 64-char hex).  
**Expected:** 400 (blocked — `ARTIFACT_NOT_CORE_VERIFIABLE` or `HASH_MISMATCH`)  

**Result:** ✅ **PASS**  
```json
{
  "code": "ARTIFACT_NOT_CORE_VERIFIABLE",
  "error": "Terminal transition requires Core-verifiable evidence. File at C:\\nonexistent\\receipt.txt is not accessible from Core.",
  "status": 400,
  "pointer_id": "<pointer_id>"
}
```
HTTP 400 — transition blocked. Error code: `ARTIFACT_NOT_CORE_VERIFIABLE`.

---

### T3 — Terminal with Core-verifiable pointer

**Scenario:** Advance a CO to `invoiced`. Attempt `invoiced → closed` with `kind: "file"`, real files from `C:\temp\evidence\` with correct `sha256` values.  
**Expected:** 200 OK  

**Result:** ✅ **PASS**  
```json
{
  "status": "transitioned",
  "from_status": "invoiced",
  "to_status": "closed"
}
```
HTTP 200 — terminal transition allowed. Hash verified on both `receipt` and `closeout` pointers.

---

## Files Evidence Used in T3

| File | Role | SHA-256 |
|------|------|---------|
| `C:\temp\evidence\receipt.txt` | receipt | `f58a8c0b86ccdcefa56f801485f83dc75e44b8b509cd67ad486e326be92b5f73` |
| `C:\temp\evidence\closeout.txt` | closeout | `d28a90a12653e213ba5d637a90f9e01d9e5b44bbd46b0d3bf1f0b7f71bfaec85` |

---

## Artifact Ingest Endpoint (INGEST-v1)

**Endpoint:** `POST /ingest` on Core (ledger-staging: port 3003, production: port 3002)  
**Purpose:** Upload artifacts from any node to Core's local filesystem. Returns a sha256 hash and a ready-to-use evidence pointer for use in terminal transitions.  
**Auth:** None (internal/Tailscale only — consistent with all other endpoints).

### Request

```http
POST /ingest
Content-Type: application/json

{
  "content_base64": "<base64-encoded file content>",
  "filename":       "receipt.pdf",
  "role":           "receipt",
  "source_agent":   "plato",
  "source_machine": "nietzsche2025",
  "metadata":       { "optional": "context" }
}
```

**Fields:**
| Field | Required | Description |
|-------|----------|-------------|
| `content_base64` | ✅ | Base64-encoded file content |
| `filename` | ✅ | Original filename (sanitized server-side) |
| `role` | ✅ | Evidence role: `approval`, `schedule`, `photo`, `checklist`, `invoice`, `receipt`, `scope_summary`, `closeout` |
| `source_agent` | ✅ | Uploading agent name |
| `source_machine` | ✅ | Origin machine hostname |
| `metadata` | ❌ | Optional JSON object with additional context |

**Constraints:**
- File size cap: **10 MB base64** (~7.5 MB actual). Larger payloads → `413 PAYLOAD_TOO_LARGE`.
- Artifacts are **immutable** after write. The same `artifact_id` is never reused.
- Stored at: `C:\North_Star_Projects\ledger\artifacts\{artifact_id}-{filename}`

### Response

```json
{
  "status": "ingested",
  "artifact_id": "e94ffd85-09ff-4489-a6ea-a71167957a0a",
  "filename": "receipt.pdf",
  "sha256": "<hex string>",
  "stored_path": "C:\\North_Star_Projects\\ledger\\artifacts\\<artifact_id>-<filename>",
  "size_bytes": 12345,
  "role": "receipt",
  "source_agent": "plato",
  "source_machine": "nietzsche2025",
  "ingested_at": "2026-03-07T02:34:33.953Z",
  "pointer": {
    "pointer_id": "<uuid>",
    "kind": "file",
    "role": "receipt",
    "uri": "C:\\North_Star_Projects\\ledger\\artifacts\\<artifact_id>-<filename>",
    "sha256": "<computed hash>",
    "immutable": true,
    "created_at": "2026-03-07T02:34:33.953Z",
    "created_by": "plato"
  }
}
```

The `pointer` field is a **ready-to-use evidence pointer** that can be passed directly in a transition request's `evidence` array.

### Typical Workflow for Terminal Transitions

```
Client node:
  1. POST /ingest with base64 file content
  2. Receive pointer object (uri + sha256 on Core's filesystem)
  3. POST /change-orders/:id/transition with evidence: [pointer]
     → Core verifies hash against local file → transition allowed
```

### Error Codes

| Code | HTTP | Meaning |
|------|------|---------|
| `MISSING_FIELDS` | 400 | Required fields not provided |
| `INVALID_ROLE` | 400 | role not in VALID_ROLES |
| `INVALID_CONTENT` | 400 | content_base64 not a string |
| `PAYLOAD_TOO_LARGE` | 413 | content_base64 > 10 MB |
| `DECODE_ERROR` | 400 | Failed to decode base64 |
| `INVALID_FILENAME` | 400 | Filename is empty or path-traversal attempt |
| `ARTIFACT_ID_COLLISION` | 500 | UUID collision (retry) |
| `WRITE_ERROR` | 500 | Filesystem write failed |

---

## Open Questions / Future Work

1. **URL kind in terminal transitions:** Currently URL artifacts are assumed network-accessible. If a URL is unreachable at transition time, it returns HASH_MISMATCH. Consider adding `URL_NOT_CORE_VERIFIABLE` for network errors (consistent with file handling).
2. **File size limit increase:** v1 cap is 10 MB base64. If larger artifacts are needed, consider streaming upload or multipart form (would require `multer` or similar).
3. **Artifact retention policy:** Currently artifacts accumulate indefinitely. A future cleanup/archival policy may be needed.

---

## Verification — Test Results

### v1.0 Tests (2026-03-06) — Cross-Node File Access Rules

**Test run:** 2026-03-06 | **All tests: 3/3 PASS**

#### T1 — Non-terminal with inaccessible file pointer
**Scenario:** `draft → proposed` with `kind: "file"`, inaccessible URI, no sha256.  
**Result:** ✅ **PASS** — 200 OK, `hash_skipped: "file_not_accessible"`.

#### T2 — Terminal with inaccessible file pointer
**Scenario:** `invoiced → closed` with inaccessible file, fake sha256.  
**Result:** ✅ **PASS** — 400 `ARTIFACT_NOT_CORE_VERIFIABLE`.

#### T3 — Terminal with Core-verifiable pointer
**Scenario:** `invoiced → closed` with real files at `C:\temp\evidence\`.  
**Result:** ✅ **PASS** — 200 OK, hash verified.

---

### v1.1 Tests (2026-03-07) — /ingest Endpoint

**Test run:** 2026-03-07 | **Server:** ledger-staging port 3003 | **All tests: 3/3 PASS**

#### T1 — Ingest small text file, verify hash and stored path

**Input:** 60-byte UTF-8 text file, role=receipt  
**Result:** ✅ **PASS**
```json
{
  "status": "ingested",
  "artifact_id": "e94ffd85-09ff-4489-a6ea-a71167957a0a",
  "filename": "receipt-test.txt",
  "sha256": "aed23ec2b53e167d220f9a5a2781232ecedbc4ec6f2d68ba1d0b7a9ea1cd6675",
  "stored_path": "C:\\North_Star_Projects\\ledger\\artifacts\\e94ffd85-09ff-4489-a6ea-a71167957a0a-receipt-test.txt",
  "size_bytes": 60
}
```
Independent `Get-FileHash` verification: SHA256 matched exactly. File written at correct path.

#### T2 — Use returned pointer in invoiced→closed terminal transition

**Scenario:** Created a fresh CO, walked through all states to `invoiced`. Ingested `receipt` and `closeout` artifacts via `/ingest`. Used the returned `pointer` objects directly in the `invoiced→closed` transition.  
**Result:** ✅ **PASS** — `200 transitioned`, `to_status: "closed"`. Hash verification passed on both pointers.

```json
{ "status": "transitioned", "from_status": "invoiced", "to_status": "closed", "revision": 7 }
```

#### T3 — File size cap enforcement

**Input:** `content_base64` with 10,485,761 characters (10 MB + 1 byte over cap)  
**Result:** ✅ **PASS** — HTTP 413
```json
{
  "error": "Payload too large. content_base64 must be <= 10 MB (10485760 chars). Got 10485761 chars.",
  "code": "PAYLOAD_TOO_LARGE",
  "max_base64_chars": 10485760,
  "received_chars": 10485761
}
```

---

*Contract v1.0 ratified 2026-03-06. v1.1 amendment ratified 2026-03-07. Implemented in `C:\North_Star_Projects\ledger\server.js` (INGEST-v1 route) and `C:\North_Star_Projects\ledger\domains\change_order\evidence.js`.*
