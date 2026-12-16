# Track C — Semantic / Field-Meaning Cleanup

**Status:** OPEN (active bounded track)
**Opened:** 2026-03-13 by Aaron directive
**Spine Owner:** Aristotle
**Field/Copy Audit:** Plato
**Dumb-Designer Walkthrough:** Empiricus
**Checkpoint:** Aaron

---

## 1. Mission

Make every major field in the OmniPools Calculator understandable to a designer who has never seen pool construction.

Specifically:
- **Explain** what each important field means and why it matters
- **Clarify** required vs. optional for every field
- **Preserve** downstream-useful fields unless proven useless
- **Fix** misleading dependency copy, placeholder text, and jargon that confuses non-experts
- **Add** good input examples where they help a user understand what to enter

Track C is **meaning cleanup, not amputations.** No field removal just because something looks duplicated or confusing. If a field's purpose is unclear, the fix is to make its purpose clear — not to delete it.

**Out of scope:**
- Track D (Hydraulics Credibility) — no calculation logic changes
- Track E (Launch Gate) — no deployment gates
- Field removal or structural refactoring
- New feature work of any kind
- Anything that changes what the calculator *computes*

---

## 2. Canonical Field-Meaning Law (ASM-C01)

> **Every user-facing field SHALL have a clear label, a human-readable description of what it means, an indication of whether it is required or optional, and — where helpful — an example of good input. No field may remain labeled with developer jargon, placeholder text, or copy that misleads a non-expert about what the field does or why it matters.**

This law governs all Track C work. Violations are defects. Compliance is validated by Empiricus via dumb-designer walkthrough.

---

## 3. Governed Objects

### 3.1 CalculatorAssumption (ASM-Cxx)

Standing assumptions that define the semantic standard Track C enforces.

| ID | Assumption | Rationale |
|----|------------|-----------|
| ASM-C01 | Canonical Field-Meaning Law (see §2 above) | Every field must be understandable to a non-expert designer. This is the governing constraint for the entire track. |
| ASM-C02 | Preserve-first policy: no field is removed unless proven to have zero downstream use AND zero user value | Prevents premature amputation. Track C cleans meaning, not structure. |
| ASM-C03 | "Required" means the calculator cannot produce a meaningful result without it. "Optional" means the calculator can proceed with a sensible default or omission. | Standardizes required/optional semantics across all fields. |

### 3.2 CalculatorDefect (DEF-Cxx)

Defects discovered during Track C audit. Registered here, fixed by Plato, validated by Empiricus.

| ID | Summary | Severity | Status | Evidence |
|----|---------|----------|--------|----------|
| *(populated during Plato audit and Empiricus walkthrough)* | | | | |

Severity scale:
- **P0 CRITICAL** — Field actively misleads user into entering wrong data
- **HIGH** — Field is incomprehensible to a non-expert; likely causes confusion or abandonment
- **MEDIUM** — Field has jargon, weak copy, or missing context that a designer would flag
- **LOW** — Minor polish (example text, tooltip wording, label refinement)

### 3.3 LaunchCriterion (LC-Cxx)

Track C passes when ALL of these are PASS.

| ID | Criterion | Status | Evidence |
|----|-----------|--------|----------|
| LC-C01 | Every required field is visually distinguished from optional fields (label, indicator, or layout) | PENDING | |
| LC-C02 | No field label contains developer jargon, internal variable names, or placeholder text (e.g., "TODO", "TBD", "fieldName") | PENDING | |
| LC-C03 | Every field that a non-expert would find confusing has a description, tooltip, or inline help that explains what it means and why it matters | PENDING | |
| LC-C04 | Fields with non-obvious expected input include an example (placeholder or hint text) | PENDING | |
| LC-C05 | No misleading dependency copy — if a field says it affects downstream calculations, it actually does; if it doesn't, the copy doesn't claim it does | PENDING | |
| LC-C06 | Empiricus completes a full dumb-designer walkthrough without encountering any field where the meaning or expected input is unclear | PENDING | |

---

## 4. Acceptance Criteria

Track C is **PASS** when:
1. All LC-Cxx criteria are PASS with Empiricus validation evidence
2. No open P0 or HIGH defects remain
3. Aaron checkpoint confirms satisfaction

Track C is **BLOCKED** if:
- A field's meaning cannot be determined without Track D hydraulics analysis (escalate, don't guess)

Track C is **FAIL** if:
- Empiricus walkthrough surfaces P0 defects that Plato cannot resolve within scope

---

## 5. Initial Suspected Field/UX Problem Areas

These are starting points for the audit, NOT a complete list. Plato and Empiricus will discover the full picture.

| Area | Suspected Issue | Priority |
|------|----------------|----------|
| Pool dimensions / shape fields | May use construction jargon without explanation (e.g., "freeboard", "bond beam") | HIGH |
| Equipment selection | Fields may reference model numbers or specs that mean nothing to a designer | HIGH |
| Site intelligence / soil fields | Geotechnical terms likely incomprehensible without context | MEDIUM |
| Intake form sections | Some fields may have placeholder text ("Enter value") that doesn't explain what value | MEDIUM |
| Dependency descriptions | Copy like "affects hydraulic calculation" — does it? How? Or is it leftover? | HIGH |
| Required vs. optional signals | May be no visual distinction — user doesn't know what they MUST fill in | HIGH |
| Pool stats / notes fields | Unclear what "notes" means in context — free text? Structured? What goes here? | LOW |
| Admin-facing fields | May expose internal IDs or developer state that confuses non-technical admin users | LOW |

---

## 6. Reporting Format

### Plato Field/Copy Audit Report
For each field audited, Plato produces:

```
FIELD: [section] → [field label as shown in UI]
CURRENT LABEL: [exact current text]
CURRENT DESCRIPTION: [exact current help/tooltip text, or "NONE"]
REQUIRED/OPTIONAL: [current state, or "UNMARKED"]
PROBLEM: [what's wrong — jargon, misleading, missing, placeholder, etc.]
RECOMMENDATION: [proposed fix — new label, new description, new example, etc.]
SEVERITY: [P0 / HIGH / MEDIUM / LOW]
DEFECT ID: [DEF-Cxx if registered]
```

### Empiricus Dumb-Designer Walkthrough Report
Empiricus walks the calculator as a non-expert. For each friction point:

```
FIELD: [section] → [field label]
CONFUSION: [what was confusing and why]
COULD I COMPLETE IT: [yes / no / guessed]
SUGGESTED FIX: [what would have made it clear]
MATCHES PLATO FINDING: [DEF-Cxx or "NEW"]
```

### Governed State Update
After each fix-validate cycle, this packet is updated with:
- DEF-Cxx status changes (CHARACTERIZED → FIX-APPLIED → FIX-VERIFIED / CLOSED)
- LC-Cxx status changes (PENDING → PASS / FAIL / BLOCKED)
- Evidence references

---

## 7. Bounded Sequence (Aaron-confirmed 2026-03-14)

```
Phase 1: Plato EXTRACTION
  Plato catalogs every user-facing field in the calculator exactly as it exists.
  Output: structured field inventory — label, description, required/optional, section.
  THIS IS NOT THE AUDIT. No judgments, no recommendations, no defect registration.
  Pure extraction of current state.

Phase 2: Plato AUDIT
  Using the extraction as input, Plato evaluates each field against ASM-C01.
  Output: audit report (§6 format) + registered DEF-Cxx defects.
  NOW judgments, recommendations, severity, defect IDs.

Phase 3: Researcher Field-Meaning Research Packet
  Researcher delivers domain research: terms designers misunderstand,
  plain-English definitions, better labels from comparable tools, risk flags.
  Output: research packet (Aaron-specified 5-section format).
  Feeds into Plato's fix cycle and Empiricus's walkthrough.

Phase 4: Empiricus Dumb-Designer Walkthrough
  Empiricus walks the app as a non-expert with NO domain knowledge.
  Output: walkthrough report (§6 format) + new DEF-Cxx if Plato missed anything.

Phase 5: Plato Fix Cycle
  Plato addresses DEF-Cxx defects, highest severity first.
  Each fix: scoped to one defect, committed with defect ID reference.
  Researcher packet informs fix copy where applicable.

Phase 6: Empiricus Re-Validation
  Empiricus re-walks fixed areas. PASS/FAIL per LC-Cxx.

Phase 7: Governed Update → Aaron Checkpoint
  When all LC-Cxx show PASS, governed state update + report to Aaron for close decision.
```

**Spine governance:** Aristotle → Plato (extraction → audit → fix) → Researcher (research packet) → Empiricus (walkthrough → validation) → governed update → Aaron checkpoint.

**Critical rule:** Extraction is NOT the audit. They are separate deliverables. No collapsing phases.

---

## Anti-Drift Rules

- **No Track D work during Track C.** If a field's meaning depends on hydraulics logic, mark it BLOCKED and move on.
- **No field removal.** Track C cleans meaning. If a field looks useless, document it — don't delete it.
- **No calculation changes.** If fixing copy reveals a calculation bug, register it for Track D — don't fix it here.
- **No structural refactoring.** Field order, grouping, and layout changes are out of scope unless directly required to distinguish required vs. optional.
- **ASM-001 (Track B law) remains in force.** No regressions to previously validated behavior.
- **All work referenced by defect ID.** No unnamed fixes.
