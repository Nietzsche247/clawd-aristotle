# Track A — Session / Auth / Persistence

**Status:** STABILIZED — 4/5 PASS, 1 BLOCKED (frozen per Aaron 2026-03-13)
**Opened:** 2026-03-10 by Aaron directive
**Frozen:** 2026-03-13 by Aaron directive — do not reopen unless (1) a real auth failure is reproduced, or (2) we decide to build a clean proof harness for LC-A01.
**Spine Owner:** Aristotle
**Implementation:** Plato
**Validation:** Empiricus
**Checkpoint:** Aaron

---

## Scope (BOUNDED — no drift)
Stabilize Google sign-in and session persistence. Nothing else.

**In scope:**
- Google sign-in flow (login, logout, re-login)
- Session persistence across page reload
- Intake data persistence across sessions
- User/session ownership model
- Admin access and visibility

**Out of scope:**
- Track B (closed)
- Track C (Semantic/Field Cleanup)
- Track D (Hydraulics Credibility)
- Track E (Launch Gate)
- Any geocode, address, or downstream trigger work

---

## Sequence (NorthStar governed)
```
Aristotle (spine/governance)
  → Plato (bounded track work — Track A ONLY)
    → Empiricus (same-track validation)
      → Checkpoint to Aaron
```

No multi-track soup. No parallel tracks. Track A is the ONLY active bounded track.

---

## Launch Criteria

| ID | Criterion | Status | Evidence |
|----|-----------|--------|----------|
| LC-A01 | No auth reset loops — user stays logged in without unexpected sign-out/sign-in cycles | **BLOCKED** | Validator-grade auth proof path incomplete; no reset loop demonstrated. Not failed on app instability, not passed either. Frozen per Aaron 2026-03-13. |
| LC-A02 | Session survives reload — refresh the page, session and auth state persist | **PASS** ✅ | Validated post-DEF-A03 fix. Aaron confirmed 2026-03-13. |
| LC-A03 | Intake data persists across sessions — data entered in intake survives logout/login and page reload | **PASS** ✅ | Validated post-DEF-A03 fix. Aaron confirmed 2026-03-13. |
| LC-A04 | User/session ownership visible and sane — clear mapping of which user owns which session, no NULL user_ids in active records | **PASS** ✅ | User "Aaron Baker" visible throughout session. Aaron confirmed 2026-03-13. |
| LC-A05 | Admin access gaps documented — known limitations in admin visibility are explicitly listed, not hidden | **PASS** ✅ | Admin link at /admin documented, gaps catalogued. Aaron confirmed 2026-03-13. |

Each criterion requires Empiricus validation with PASS/FAIL + evidence artifact before Track A can close.

---

## Governed Defects

| ID | Summary | Severity | Status | Evidence |
|----|---------|----------|--------|----------|
| DEF-A03 | Intake data destroyed on reload — Zod schema requires poolStats.notes as z.string() but data saves undefined. loadIntake() returns null, falls back to factory defaults, overwrites localStorage. siteIntelligenceReport has similar mismatches. | **P0 CRITICAL** | **CLOSED / FIX-VERIFIED** ✅ | Aaron confirmed 2026-03-13 |
| DEF-A01 | Auth fetch cascade — listSessions fails with "Failed to fetch" x4 per page load. No infinite reload but errors cascade and block session migration. | HIGH | CHARACTERIZED | Empiricus 2026-03-10 — reproduced on production |
| DEF-A02 | NULL user_id — 12/18 sessions have null user_id, only device_fingerprint. migrateAnonymousSessions never runs because listSessions fails (blocked by DEF-A01). | HIGH | CHARACTERIZED | Empiricus 2026-03-10 — reproduced on production |
| DEF-A04 | Admin visibility gaps — Sessions/Users/Test Runs tabs exist but cannot view state_json, edit/delete sessions, reassign ownership, or manage roles. | MEDIUM | CHARACTERIZED | Empiricus 2026-03-10 — documented on production |

**Characterization report:** `C:\North_Star_Projects\omnipoolsaz-local\DEFECT_CHARACTERIZATION_TRACK_A.md`

**Fix priority (governed, per Aaron 2026-03-10 19:08 MST):**
1. **DEF-A03** (P0 — save confirms but data lost on reload. User-visible data-loss path. THE Track A blocker.)
2. **DEF-A01** (HIGH — auth reset loop, only if still reproducible in clean sign-in test)
3. **DEF-A02** (HIGH — NULL user_id records)
4. **DEF-A04** (MEDIUM — admin visibility gaps)

**Aaron directive:** Do not let infra-side concerns outrank the user-visible data-loss path.

---

## Workflow

### Phase 1: Characterize (Empiricus)
Empiricus runs a fresh designer walkthrough focused on auth/session:
1. Google sign-in → verify session created with correct user_id
2. Reload page → verify session + auth survive
3. Enter intake data → reload → verify data persists
4. Logout → login → verify intake data still present
5. Document admin view — what can admin see? What's missing?

Output: Formal characterization of DEF-A01 through DEF-A04 with reproduction steps and evidence.

### Phase 2: Fix (Plato)
Plato addresses confirmed defects one at a time. Each fix:
- Scoped to ONE defect
- Committed with clear reference to defect ID
- Deployed to production (Lovable)

### Phase 3: Validate (Empiricus)
Empiricus re-runs characterization suite against each fix. PASS/FAIL per launch criterion.

### Phase 4: Checkpoint (Aaron)
When all launch criteria show PASS, Aristotle reports to Aaron for close decision.

---

## Anti-Drift Rules
- No Track C/D work during Track A
- No geocode/address changes
- No hydraulics changes
- If a Track A fix touches intake, verify it doesn't regress Track B (ASM-001 law)
- All work referenced by defect ID
